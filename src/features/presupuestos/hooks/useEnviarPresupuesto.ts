import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { generatePresupuestoPDF } from "@/utils/pdfGenerator";
import { queueAndSendEmail } from "@/utils/email";
import { buildPresupuestoEmailHtml, presupuestoEmailSubject } from "../emailTemplate";
import { camposPresupuestoFaltantes, type ClientePresupuesto, type DatosPresupuesto } from "../types";

// URL heredada de n8n (modo test). Ver deuda técnica en CLAUDE.md.
const WEBHOOK_URL = "https://n8n-n8n.qqtfab.easypanel.host/webhook-test/66abaac8-fdce-4dde-a287-df61767ba4af";
const BUCKET = "presupuestos-pdf";

export interface EnviarPresupuestoParams {
  cliente: ClientePresupuesto;
  datos: DatosPresupuesto;
  /** Documento hecho a mano. Si es null se usa la plantilla del sistema. */
  archivo: File | null;
  enviarEmail: boolean;
}

/** Sube el PDF de plantilla para poder adjuntarlo al email. */
const subirPdfPlantilla = async (cliente: ClientePresupuesto, datos: DatosPresupuesto) => {
  const blob = generatePresupuestoPDF(
    {
      adminname: cliente.adminname,
      adminemail: cliente.adminemail,
      communityname: cliente.communityname,
      buildingaddress: cliente.buildingaddress,
      buildingtype: cliente.buildingtype,
      units: cliente.units,
      vendedor: cliente.vendedor,
    },
    datos,
  );
  const path = `presupuestos-generados/${cliente.id}/${Date.now()}.pdf`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: "application/pdf", upsert: true });
  if (error) return null;
  return {
    url: supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl,
    filename: `presupuesto_${cliente.communityname}.pdf`,
  };
};

/**
 * Crea el presupuesto de un prospecto: pasa el prospecto a "Presupuesto Enviado",
 * guarda el registro (con el documento manual si lo hay), envía el email si se pidió
 * y avisa al webhook de n8n. Lo usan la página de envío y el diálogo del vendedor.
 */
export const useEnviarPresupuesto = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ cliente, datos, archivo, enviarEmail }: EnviarPresupuestoParams) => {
      // 1. Estado del prospecto
      const { error: updateError } = await supabase
        .from("prospectos")
        .update({ estado_contacto: "Presupuesto Enviado" })
        .eq("id", cliente.id);
      if (updateError) throw updateError;

      // 2. Documento manual
      let docUrl: string | null = null;
      if (archivo) {
        const fileName = `presupuesto_${cliente.id}_${Date.now()}_${archivo.name}`;
        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(fileName, archivo, { contentType: archivo.type, upsert: true });
        if (uploadError) {
          if (import.meta.env.DEV) console.error("Error subiendo el presupuesto:", uploadError);
          toast({ title: "Advertencia", description: "No se pudo subir el documento; se usará la plantilla del sistema.", variant: "destructive" });
        } else {
          docUrl = supabase.storage.from(BUCKET).getPublicUrl(fileName).data.publicUrl;
        }
      }

      // 3. Registro del presupuesto
      const { data: presupuestoRow, error: presupuestoError } = await supabase
        .from("presupuestos")
        .insert([{ prospecto_id: cliente.id, estado: "Enviado", datos_presupuesto: datos as unknown as Json, doc_presupuesto: docUrl }])
        .select("id")
        .single();
      if (presupuestoError) {
        if (import.meta.env.DEV) console.error("Error creando el presupuesto:", presupuestoError);
        toast({ title: "Advertencia", description: "Estado actualizado pero hubo un error al crear el presupuesto.", variant: "destructive" });
      }

      // 4. Email al cliente
      if (enviarEmail) {
        try {
          const adjunto = docUrl
            ? { url: docUrl, filename: archivo?.name }
            : await subirPdfPlantilla(cliente, datos);
          const result = await queueAndSendEmail({
            toEmail: cliente.adminemail,
            toName: cliente.adminname,
            subject: presupuestoEmailSubject(cliente.communityname),
            bodyHtml: buildPresupuestoEmailHtml(cliente.communityname, cliente.adminname, !!adjunto?.url),
            attachmentUrl: adjunto?.url,
            attachmentFilename: adjunto?.filename,
            tipo: "presupuesto",
            relatedId: presupuestoRow?.id,
          });
          if (result.sent) {
            toast({ title: "Email enviado", description: `Presupuesto enviado a ${cliente.adminemail}.` });
          } else if (result.queued) {
            toast({ title: "Email pendiente", description: result.message || "El email quedó registrado y se enviará al configurar el correo." });
          }
        } catch (e) {
          if (import.meta.env.DEV) console.error("Error al enviar el email del presupuesto:", e);
          toast({ title: "Email no enviado", description: "El presupuesto se creó, pero no se pudo enviar el email.", variant: "destructive" });
        }
      }

      // 5. Webhook n8n (no bloquea)
      try {
        await fetch(WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          mode: "no-cors",
          body: JSON.stringify({ ...cliente, estado_contacto: "Presupuesto Enviado", datos_presupuesto: datos, timestamp: new Date().toISOString(), source: "Kristalina CRM" }),
        });
      } catch (e) {
        if (import.meta.env.DEV) console.error("Webhook error:", e);
      }
    },
    onSuccess: (_data, { cliente }) => {
      queryClient.invalidateQueries({ queryKey: ["prospectos"] });
      toast({ title: "Presupuesto creado", description: `El presupuesto para ${cliente.communityname} quedó registrado.` });
    },
    onError: (error) => {
      if (import.meta.env.DEV) console.error("Error procesando el presupuesto:", error);
      toast({ title: "Error", description: "Ha ocurrido un error al procesar el presupuesto.", variant: "destructive" });
    },
  });

  /** Valida y envía. Devuelve true si terminó bien. */
  const enviar = async (params: EnviarPresupuestoParams): Promise<boolean> => {
    const faltantes = camposPresupuestoFaltantes(params.datos);
    if (faltantes.length > 0) {
      toast({ title: "Información incompleta", description: `Completa los siguientes campos obligatorios: ${faltantes.join(", ")}.`, variant: "destructive" });
      return false;
    }
    try {
      await mutation.mutateAsync(params);
      return true;
    } catch {
      return false;
    }
  };

  return { enviar, isSubmitting: mutation.isPending };
};
