import type { Tables } from "@/integrations/supabase/types";
import { generateContratoPDF, type DatosContrato } from "@/utils/contractPdfGenerator";
import type { Quote } from "@/utils/quoteStorage";
import { ORIGEN_CARGA_DIRECTA } from "./hooks/useCargaDirecta";

type Contrato = Tables<"contratos">;

/**
 * Hay contrato para descargar si se subió un archivo o si tiene los datos legales de la
 * plantilla. Carga directa sin archivo: no hay datos legales para armar el contrato.
 */
export const tieneContratoDescargable = (contrato: Contrato) => {
  const datos = contrato.datos_contrato as { origen?: string } | null;
  return !!contrato.doc_contrato || (!!datos && datos.origen !== ORIGEN_CARGA_DIRECTA);
};

/** Abre el contrato subido a mano o, si no hay, genera el PDF de la plantilla (igual que la lista anterior). */
export const descargarContrato = (contrato: Contrato, cliente: Quote) => {
  if (contrato.doc_contrato) {
    const a = document.createElement("a");
    a.href = contrato.doc_contrato;
    a.target = "_blank";
    a.download = `contrato_${cliente.communityname}.pdf`;
    a.click();
    return;
  }
  const blob = generateContratoPDF(
    {
      adminname: cliente.adminname || "",
      adminemail: cliente.adminemail || "",
      communityname: cliente.communityname || "",
      buildingaddress: cliente.buildingaddress ?? null,
      buildingtype: cliente.buildingtype || "",
      units: cliente.units || 0,
      vendedor: cliente.vendedor ?? null,
      monto: null,
    },
    contrato.datos_contrato as unknown as DatosContrato
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `contrato_${cliente.communityname}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
};
