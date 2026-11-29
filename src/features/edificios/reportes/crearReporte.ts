import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import type { Edificio } from "../hooks/useEdificio";
import { blobToDataUrl, compressImage } from "./imagenes";
import { buildReportePDFBlob, subirReportePDF } from "./reportePdf";

export interface ReporteFormValues {
  efectividad: string;
  efectividadComentario: string;
  condicionGeneral: string;
  funcionamiento: string;
  fechaRevision: string;
  revisadoPor: string;
  requiereMantenimiento: boolean;
  detalleMantenimiento: string;
  fechaProximaMantenimiento: string;
  observacionesGenerales: string;
  conclusion: string;
}

export const REPORTE_FORM_INICIAL: ReporteFormValues = {
  efectividad: "",
  efectividadComentario: "",
  condicionGeneral: "",
  funcionamiento: "",
  fechaRevision: "",
  revisadoPor: "",
  requiereMantenimiento: false,
  detalleMantenimiento: "",
  fechaProximaMantenimiento: "",
  observacionesGenerales: "",
  conclusion: "",
};

export interface ReporteCreado {
  reportId: string;
  pdfUrl: string;
  fileName: string;
}

/**
 * Crea un reporte del edificio: comprime las imágenes, genera el PDF una sola vez
 * (con las imágenes embebidas), lo sube a storage y guarda el registro.
 */
export const crearReporte = async (item: Edificio, form: ReporteFormValues, images: File[]): Promise<ReporteCreado> => {
  // 1. Comprimir las imágenes y convertirlas a data URL (NO se suben sueltas:
  //    quedan embebidas dentro del PDF).
  const imagenesDataUrls: string[] = [];
  for (const file of images) {
    const compressed = await compressImage(file);
    imagenesDataUrls.push(await blobToDataUrl(compressed));
  }

  const datosReporte: any = {
    efectividad: form.efectividad,
    efectividad_comentario: form.efectividadComentario,
    condicion_general: form.condicionGeneral,
    funcionamiento: form.funcionamiento,
    fecha_revision: form.fechaRevision,
    revisado_por: form.revisadoPor,
    requiere_mantenimiento: form.requiereMantenimiento,
    detalle_mantenimiento: form.detalleMantenimiento,
    fecha_proxima_mantenimiento: form.fechaProximaMantenimiento,
    observaciones_generales: form.observacionesGenerales,
    conclusion: form.conclusion,
  };

  // 2. Número de reporte = cantidad actual + 1.
  const { count } = await supabase
    .from("reportes")
    .select("id", { count: "exact", head: true })
    .eq("gestion_id", item.id);
  const numero = (count || 0) + 1;

  // 3. Generar el PDF UNA vez (con las imágenes embebidas) y subirlo a storage.
  const blob = await buildReportePDFBlob(
    item,
    datosReporte,
    imagenesDataUrls,
    numero,
    format(new Date(), "dd/MM/yyyy"),
  );
  const { pdfUrl, fileName } = await subirReportePDF(item, blob, numero);
  datosReporte.pdf_url = pdfUrl;

  // 4. Guardar el reporte con la URL del PDF (ya no se guardan imágenes sueltas).
  const { data: inserted, error } = await supabase.from("reportes").insert({
    gestion_id: item.id,
    datos_reporte: datosReporte as any,
  }).select("id").single();
  if (error) throw error;

  return { reportId: inserted.id, pdfUrl, fileName };
};
