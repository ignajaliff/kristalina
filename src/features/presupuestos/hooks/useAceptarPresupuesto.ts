import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { DatosContrato } from "@/utils/contractPdfGenerator";
import type { Quote } from "@/utils/quoteStorage";

interface AceptarParams {
  quote: Quote;
  legalData: DatosContrato;
  /** Contrato subido a mano (modo manual). Null = contrato de plantilla. */
  manualContractFile: File | null;
}

/**
 * Acepta un presupuesto: lo marca "Aceptado", sube el contrato manual si lo hay,
 * crea el registro en `contratos` y pasa el prospecto a "Presupuesto Aceptado".
 * Lógica movida tal cual desde el popup AcceptQuoteDialog.
 */
export const useAceptarPresupuesto = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Guard síncrono: evita que un doble clic cree dos contratos mientras
  // el envío asíncrono (subida de archivo + inserts) está en curso.
  const isProcessingRef = useRef(false);

  /** Devuelve true si el presupuesto quedó aceptado. */
  const aceptar = async ({ quote, legalData, manualContractFile }: AceptarParams): Promise<boolean> => {
    if (!quote?.presupuesto_id) return false;
    if (isProcessingRef.current) return false; // evita doble ejecución por doble clic
    isProcessingRef.current = true;

    setIsSubmitting(true);
    try {
      const { error: updateError } = await supabase
        .from("presupuestos")
        .update({
          estado: "Aceptado",
          fecha_aprobacion: new Date().toISOString().split("T")[0],
        })
        .eq("id", quote.presupuesto_id);

      if (updateError) throw updateError;

      let docUrl: string | null = null;
      if (manualContractFile) {
        const fileName = `contrato_${quote.id}_${Date.now()}.pdf`;
        const { error: uploadError } = await supabase.storage
          .from("presupuestos-pdf")
          .upload(fileName, manualContractFile, { contentType: manualContractFile.type });

        if (uploadError) {
          if (import.meta.env.DEV) console.error("Error uploading contract file:", uploadError);
        } else {
          const { data: urlData } = supabase.storage.from("presupuestos-pdf").getPublicUrl(fileName);
          docUrl = urlData.publicUrl;
        }
      }

      const { error: contratoError } = await supabase.from("contratos").insert([
        {
          prospecto_id: quote.id,
          estado_contrato: "Contrato no firmado",
          estado_equipos: "Equipos sin instalar",
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          datos_contrato: { ...legalData, datos_presupuesto: quote.datos_presupuesto } as any,
          doc_contrato: docUrl,
        },
      ]);

      if (contratoError) {
        if (import.meta.env.DEV) console.error("Error creating contrato:", contratoError);
        toast({ title: "Advertencia", description: "Presupuesto aceptado pero hubo un error al crear el contrato." });
      }

      await supabase.from("prospectos").update({ estado_contacto: "Presupuesto Aceptado" }).eq("id", quote.id);

      queryClient.invalidateQueries({ queryKey: ["presupuestos"] });
      toast({ title: "Presupuesto aceptado", description: "El contrato ha sido generado y almacenado correctamente." });
      return true;
    } catch (error) {
      if (import.meta.env.DEV) console.error("Error al aceptar presupuesto:", error);
      toast({
        title: "Error",
        description: "Ha ocurrido un error al procesar el presupuesto.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsSubmitting(false);
      isProcessingRef.current = false;
    }
  };

  return { aceptar, isSubmitting };
};
