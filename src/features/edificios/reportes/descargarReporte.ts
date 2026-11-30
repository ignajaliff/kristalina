import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import type { Edificio } from "../hooks/useEdificio";
import { buildReportePDFBlob } from "./reportePdf";

interface ReporteDescargable {
  created_at: string;
  datos_reporte: unknown;
}

const guardarBlob = (blob: Blob, nombre: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
};

/**
 * Descarga el PDF de un reporte. Los reportes nuevos bajan el PDF guardado (el mismo
 * que se envió por email); los viejos, sin `pdf_url`, se regeneran con sus imágenes.
 */
export const descargarReportePdf = async (item: Edificio, reporte: ReporteDescargable, numero: number) => {
  try {
    const datos = (reporte.datos_reporte as { pdf_url?: string; imagenes?: string[] } | null) || {};
    const nombre = `reporte_${numero}_${item.communityname || "edificio"}.pdf`;

    if (datos.pdf_url) {
      const resp = await fetch(datos.pdf_url);
      guardarBlob(await resp.blob(), nombre);
      return;
    }

    const imagenesDelReporte = Array.isArray(datos.imagenes) ? datos.imagenes : [];
    const blob = await buildReportePDFBlob(
      item,
      reporte.datos_reporte,
      imagenesDelReporte,
      numero,
      format(parseISO(reporte.created_at), "dd/MM/yyyy"),
    );
    guardarBlob(blob, nombre);
  } catch (err) {
    if (import.meta.env.DEV) console.error("Error al descargar el reporte:", err);
    toast.error("Hubo un error al generar el PDF del reporte");
  }
};
