import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { setFacturaEmailStatus } from "../emailStatusStore";
import { enviarFacturaEmail } from "../facturaEmail";
import { GESTION_QUERY_KEY } from "./useGestionPagos";
import type { GestionItem } from "../types";

export interface EmitirFacturaParams {
  item: GestionItem;
  mes: number;
  /** La factura es obligatoria para emitir. */
  file: File;
}

/**
 * Emite la factura de un mes: sube el archivo, marca el pago como emitido y
 * envía el email al cliente en segundo plano (el progreso se ve en la fila de
 * la lista). Lógica movida tal cual desde GestionPagos.tsx.
 */
export const useEmitirFactura = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ item, mes, file }: EmitirFacturaParams) => {
      // 1. Subir la factura a Storage.
      const ext = file.name.split(".").pop();
      const filePath = `facturas/${item.id}/mes-${mes}-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("presupuestos-pdf")
        .upload(filePath, file, { upsert: true, contentType: file.type });
      if (uploadError) throw uploadError;
      const { data: publicUrlData } = supabase.storage.from("presupuestos-pdf").getPublicUrl(filePath);
      const facturaUrl = publicUrlData.publicUrl;

      // 2. Marcar la factura como emitida y guardar el archivo en el pago.
      const { error } = await supabase
        .from("pagos")
        .update({
          fecha_emision: format(new Date(), "yyyy-MM-dd"),
          factura_url: facturaUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("gestion_id", item.id)
        .eq("mes", mes);
      if (error) throw error;

      return facturaUrl;
    },
    onSuccess: (facturaUrl, { item, mes, file }) => {
      toast({
        title: "Factura emitida",
        description: `Factura del mes ${mes} cargada y marcada como emitida.`,
      });
      queryClient.invalidateQueries({ queryKey: GESTION_QUERY_KEY });

      // 3. Enviar el email al cliente EN SEGUNDO PLANO, mostrando el progreso
      //    (enviando → enviado / error) directamente en la fila del edificio.
      setFacturaEmailStatus(item.id, "sending");
      enviarFacturaEmail(item, facturaUrl, file.name)
        .then((res) => {
          setFacturaEmailStatus(item.id, res.sent ? "sent" : "error");
          if (!res.sent) {
            toast({
              title: "Email pendiente",
              description: res.message || "La factura se emitió, pero el email quedó pendiente de envío.",
              variant: "destructive",
            });
          }
        })
        .catch((e) => {
          if (import.meta.env.DEV) console.error("Error enviando email de factura:", e);
          setFacturaEmailStatus(item.id, "error");
          toast({
            title: "Error de email",
            description: "La factura se emitió, pero falló el envío del email al cliente.",
            variant: "destructive",
          });
        });
    },
    onError: (error) => {
      if (import.meta.env.DEV) console.error(error);
      toast({
        title: "Error",
        description: "No se pudo emitir la factura.",
        variant: "destructive",
      });
    },
  });
};
