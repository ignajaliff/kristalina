import type { PillTone } from "@/components/layout/StatusPill";
import { computeEstado } from "@/features/pagos/estado";
import type { PagoRecord } from "./types";

/** Los cinco estados de pago, en el orden de los filtros de la lista. */
export const ESTADOS_PAGO = ["Mes pagado", "En fecha/No pagado", "No en fecha", "Factura no Emitida", "Factura Emitida"] as const;

interface EstadoInfo {
  /** Texto de la píldora. */
  label: string;
  /** Texto corto del filtro de la lista. */
  chip: string;
  tone: PillTone;
  /** Punto de color del filtro. */
  dotClass: string;
  /** Color del texto cuando el estado se muestra como dato. */
  textClass: string;
}

const ESTADO_INFO: Record<string, EstadoInfo> = {
  "Mes pagado": { label: "Mes pagado", chip: "Pagado", tone: "success", dotClass: "bg-success", textClass: "text-success" },
  "En fecha/No pagado": { label: "En fecha / No pagado", chip: "Por cobrar", tone: "danger", dotClass: "bg-destructive", textClass: "text-destructive" },
  "No en fecha": { label: "No en fecha", chip: "No en fecha", tone: "info", dotClass: "bg-info", textClass: "text-info" },
  "Factura no Emitida": { label: "Factura no emitida", chip: "Factura no emitida", tone: "warning", dotClass: "bg-warning", textClass: "text-warning" },
  "Factura Emitida": { label: "Factura emitida", chip: "Factura emitida", tone: "invoice", dotClass: "bg-invoice", textClass: "text-invoice" },
};

export const estadoInfo = (estado: string): EstadoInfo =>
  ESTADO_INFO[estado] ?? { label: estado, chip: estado, tone: "neutral", dotClass: "bg-faint", textClass: "text-foreground" };

/** Estado de un pago según la fecha de hoy y el método de cobro (misma regla que Gestión de pagos). */
export const estadoDePago = (pago: PagoRecord, metodoCobro: string): string => computeEstado(pago, metodoCobro);

interface ConPagos {
  pagos: unknown;
  metodo_cobro: string;
  estadopago: string;
}

/**
 * Estado actual del edificio: el del próximo pago pendiente. Si no tiene pagos
 * configurados, el estado resumido guardado en `gestion.estadopago`.
 */
export const estadoActualEdificio = (item: ConPagos): string => {
  const pagos = Array.isArray(item.pagos) ? [...(item.pagos as PagoRecord[])].sort((a, b) => a.mes - b.mes) : [];
  if (pagos.length === 0) return item.estadopago;
  const nextPending = pagos.find((p) => !p.pagado);
  if (!nextPending) return "Mes pagado";
  return computeEstado(nextPending, item.metodo_cobro);
};
