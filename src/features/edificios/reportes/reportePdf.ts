import { supabase } from "@/integrations/supabase/client";
import { generateReportePDF } from "@/utils/reportPdfGenerator";
import { EMPTY_ACTIVIDAD, type ActividadRow, type PagoRecord } from "../types";

// ═══════════════════════════════════════════════════════════════════════
// Genera el PDF del reporte a partir de los datos del edificio + el reporte.
// `imagenesParaPdf` pueden ser data URLs (al crear) o URLs remotas (reportes
// viejos que aún tienen imágenes en storage).
// ═══════════════════════════════════════════════════════════════════════
export const buildReportePDFBlob = async (
  item: any,
  datosReporte: any,
  imagenesParaPdf: string[],
  numero: number,
  fecha: string,
): Promise<Blob> => {
  const clientePdf = {
    communityname: item.communityname,
    adminname: item.adminname,
    adminemail: item.adminemail,
    buildingaddress: item.buildingaddress,
    buildingtype: item.buildingtype,
    units: item.units,
    vendedor: (item as any).user_roles?.nombre ?? null,
  } as any;

  const pagosJson: PagoRecord[] = Array.isArray(item.pagos)
    ? [...item.pagos].sort((a: PagoRecord, b: PagoRecord) => a.mes - b.mes)
    : [];
  const moneda = (item.data_presupuesto as any)?.datos_presupuesto?.moneda;
  const hasTorre = (item.data_presupuesto as any)?.datos_presupuesto?.torre_enfriamiento === true;
  const actividad: ActividadRow[] = Array.isArray(item.actividad_solucion) && item.actividad_solucion.length > 0
    ? item.actividad_solucion
    : EMPTY_ACTIVIDAD;
  const torre: ActividadRow[] = Array.isArray(item.torre_enfriamiento) && (item.torre_enfriamiento as any[]).length > 0
    ? (item.torre_enfriamiento as ActividadRow[])
    : EMPTY_ACTIVIDAD;

  return generateReportePDF({
    cliente: clientePdf,
    pagosJson,
    montoRenting: item.monto_renting || 0,
    moneda,
    datosReporte,
    numero,
    fecha,
    actividadSolucion: actividad,
    torreEnfriamiento: hasTorre ? torre : undefined,
    imagenesReporte: imagenesParaPdf,
    dataContrato: (item.data_contrato as any)?.datos_contrato || {},
  });
};

// Sube el PDF del reporte a storage y devuelve su URL pública + nombre de archivo.
export const subirReportePDF = async (item: any, blob: Blob, numero: number) => {
  const fileName = `reporte_${numero}_${(item.communityname || "edificio").replace(/[^a-zA-Z0-9-_]/g, "_")}.pdf`;
  const filePath = `reportes-pdf/${item.id}/${Date.now()}-${fileName}`;
  const { error: upErr } = await supabase.storage
    .from("presupuestos-pdf")
    .upload(filePath, blob, { upsert: true, contentType: "application/pdf" });
  if (upErr) throw upErr;
  const { data: pub } = supabase.storage.from("presupuestos-pdf").getPublicUrl(filePath);
  return { pdfUrl: pub.publicUrl, fileName };
};
