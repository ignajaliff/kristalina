import type { PillTone } from "@/components/layout/StatusPill";
import type { Tables } from "@/integrations/supabase/types";
import type { Quote } from "@/utils/quoteStorage";
import { CONTRATO_FIRMADO } from "@/features/contratos/estados";

/**
 * Un registro del CRM "Presupuestos y contratos": el presupuesto de un prospecto
 * y, si ya fue aceptado, su contrato. El seguimiento parte en el presupuesto y
 * continúa en el contrato hasta que el cliente pasa a Gestión de edificios.
 */
export interface Registro {
  /** Id de la ruta: el del presupuesto (o el del contrato si no tiene presupuesto). */
  id: string;
  quote: Quote;
  contrato: Tables<"contratos"> | null;
  /** Falso solo para contratos sin presupuesto asociado (datos antiguos). */
  tienePresupuesto: boolean;
}

export type Etapa = "enviado" | "firma" | "instalacion";

/**
 * Etapa del seguimiento, con los campos que ya existen:
 * presupuesto "Enviado" → enviado; aceptado sin contrato firmado → firma; contrato firmado → instalación.
 */
export const etapaDe = (r: Registro): Etapa => {
  if (!r.contrato && r.quote.status === "Enviado") return "enviado";
  if (!r.contrato || r.contrato.estado_contrato !== CONTRATO_FIRMADO) return "firma";
  return "instalacion";
};

export const ETAPAS: Record<Etapa, { paso: number; label: string; descripcion: string; tone: PillTone; barra: string; siguiente: string }> = {
  enviado: { paso: 1, label: "Presupuesto enviado", descripcion: "Esperando respuesta del cliente", tone: "primary", barra: "bg-primary", siguiente: "Aceptar presupuesto" },
  firma: { paso: 2, label: "Contrato por firmar", descripcion: "Presupuesto aceptado, falta la firma", tone: "warning", barra: "bg-warning", siguiente: "Marcar firmado" },
  instalacion: { paso: 3, label: "Instalación pendiente", descripcion: "Contrato firmado, faltan los equipos", tone: "invoice", barra: "bg-invoice", siguiente: "Registrar instalación" },
};

export const ORDEN_ETAPAS: Etapa[] = ["enviado", "firma", "instalacion"];

const SOLO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

/** "12 nov 2026". Las fechas sin hora (yyyy-mm-dd) se leen al mediodía para no correrse de día. */
export const formatFecha = (value?: string | null): string => {
  if (!value) return "—";
  const date = new Date(SOLO_FECHA.test(value) ? `${value}T12:00:00` : value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" });
};

export const formatMonto = (value: unknown, moneda?: string): string => {
  if (typeof value !== "number" || !(value > 0)) return "—";
  return moneda === "UF" ? `${value.toLocaleString("es-CL")} UF` : `$${Math.round(value).toLocaleString("es-CL")}`;
};

export const hoyISO = () => new Date().toLocaleDateString("en-CA");

/** Datos del presupuesto (JSON heredado) con los campos que muestra el CRM. */
export const datosPresupuesto = (quote: Quote) => {
  const d = (quote.datos_presupuesto ?? {}) as Record<string, unknown>;
  const numero = (v: unknown) => (typeof v === "number" ? v : undefined);
  return {
    moneda: typeof d.moneda === "string" ? d.moneda : undefined,
    total: numero(d.presupuesto_total_deptos),
    descuento: numero(d.descuento_porcentaje),
    instalacion: numero(d.precio_instalacion),
    anos: numero(d.anos_contrato) ?? (typeof d.anos_contrato === "string" ? parseInt(d.anos_contrato) || undefined : undefined),
    matriz: numero(d.matriz_principal),
    recirculacion: numero(d.recirculacion),
    torre: !!d.torre_enfriamiento,
  };
};

/** Última fecha relevante de la etapa en que está el registro (columna "Última fecha"). */
export const ultimaFecha = (r: Registro): { label: string; fecha: string } => {
  const etapa = etapaDe(r);
  if (etapa === "enviado") return { label: "Enviado", fecha: formatFecha(r.quote.created_at) };
  if (etapa === "firma") return { label: "Aceptado", fecha: formatFecha(r.quote.fecha_aprobacion ?? r.contrato?.created_at) };
  return { label: "Firmado", fecha: formatFecha(r.contrato?.fecha_contrato_firmado) };
};

export const tipoYUnidades = (quote: Quote, labels: Record<string, string>) =>
  [labels[quote.buildingtype] ?? quote.buildingtype, quote.units > 0 ? `${quote.units} unidades` : null].filter(Boolean).join(" · ") || "—";
