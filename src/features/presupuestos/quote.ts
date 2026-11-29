import type { Quote } from "@/utils/quoteStorage";
import { generatePresupuestoPDF } from "@/utils/pdfGenerator";

/** Base de rutas según el rol de la URL actual (`/seller/...` o `/admin/...`). */
export const basePresupuestos = (pathname: string) => (pathname.startsWith("/seller") ? "/seller/quotes" : "/admin/quotes");

/** Fila de `presupuestos` con su prospecto → `Quote` (misma forma que usan las listas). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const presupuestoAQuote = (item: any): Quote => {
  const prospecto = item.prospectos;
  let additional_at: Array<{ name: string; email: string }> = [];
  if (prospecto?.additional_at) {
    try {
      if (typeof prospecto.additional_at === "string") additional_at = JSON.parse(prospecto.additional_at);
      else if (Array.isArray(prospecto.additional_at)) additional_at = prospecto.additional_at;
    } catch {
      additional_at = [];
    }
  }

  return {
    id: prospecto?.id || item.id,
    presupuesto_id: item.id,
    adminname: prospecto?.adminname || "",
    adminemail: prospecto?.adminemail || "",
    managementcompany: prospecto?.managementcompany,
    communityname: prospecto?.communityname || "",
    buildingaddress: prospecto?.buildingaddress,
    comuna: prospecto?.comuna,
    region: prospecto?.region,
    buildingtype: prospecto?.buildingtype || "",
    units: prospecto?.units || 0,
    vendedor: prospecto?.vendedor,
    vendedor_id: prospecto?.vendedor_id,
    estado_contacto: prospecto?.estado_contacto,
    nombre_portero: prospecto?.nombre_portero,
    notas: prospecto?.notas,
    additional_at,
    datos_presupuesto: item.datos_presupuesto,
    doc_presupuesto: item.doc_presupuesto || undefined,
    estado: item.estado as "Enviado" | "Aceptado",
    fecha_aprobacion: item.fecha_aprobacion,
    created_at: item.created_at,
    status: item.estado as "Enviado" | "Aceptado",
  };
};

/** Colores del badge de estado del presupuesto (tokens del sistema). */
export const estadoPresupuestoClass = (estado: string) =>
  estado === "Aceptado"
    ? "border-success/20 bg-success/10 text-success hover:bg-success/10"
    : "border-primary/20 bg-accent text-primary hover:bg-accent";

export const tieneDocumento = (quote: Quote) => !!quote.doc_presupuesto || !!quote.datos_presupuesto;

/** Abre el documento cargado a mano o, si no hay, descarga el PDF de la plantilla. */
export const descargarPresupuesto = (quote: Quote) => {
  if (quote.doc_presupuesto) {
    window.open(quote.doc_presupuesto, "_blank");
    return;
  }
  if (!quote.datos_presupuesto) return;
  const blob = generatePresupuestoPDF(
    {
      adminname: quote.adminname,
      adminemail: quote.adminemail,
      communityname: quote.communityname,
      buildingaddress: quote.buildingaddress,
      buildingtype: quote.buildingtype,
      units: quote.units,
      vendedor: quote.vendedor,
    },
    quote.datos_presupuesto,
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `presupuesto_${quote.communityname}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
};
