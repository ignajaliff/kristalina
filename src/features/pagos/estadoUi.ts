import type { PillTone } from "@/components/layout/StatusPill";

/** Agrupación de los estados de pago para tarjetas, filtros y barras. */
export type EstadoClave = "paid" | "over" | "emit" | "noem" | "wait";

interface EstadoUi {
  clave: EstadoClave | null;
  tone: PillTone;
  /** Texto de la píldora de estado. */
  label: string;
}

/** Cómo se muestra cada estado que devuelve `computeEstado` / `getRelevantPago`. */
const ESTADOS: Record<string, EstadoUi> = {
  "Mes pagado": { clave: "paid", tone: "success", label: "Mes pagado" },
  // Edificios sin pagos generados que quedaron con el resumen "Al día": cuentan como pagados (igual que el filtro anterior).
  "Al día": { clave: "paid", tone: "success", label: "Al día" },
  "En fecha/No pagado": { clave: "over", tone: "danger", label: "En fecha / No pagado" },
  "No en fecha": { clave: "wait", tone: "info", label: "No en fecha" },
  "Factura no Emitida": { clave: "noem", tone: "warning", label: "Factura no emitida" },
  "Factura Emitida": { clave: "emit", tone: "invoice", label: "Factura emitida" },
};

export const estadoUi = (estado: string): EstadoUi => ESTADOS[estado] ?? { clave: null, tone: "neutral", label: estado || "Sin estado" };

interface ClaveUi {
  /** Nombre en la tarjeta de montos. */
  label: string;
  /** Nombre corto en el filtro de píldoras. */
  chip: string;
  dot: string;
  text: string;
  card: string;
}

/** Colores y textos de cada grupo de estados. */
export const CLAVE_UI: Record<EstadoClave, ClaveUi> = {
  paid: {
    label: "Pagado",
    chip: "Pagado",
    dot: "bg-state-paid",
    text: "text-success",
    card: "bg-success-soft/60 shadow-[inset_0_0_0_1px_hsl(var(--state-paid)/0.2)]",
  },
  over: {
    label: "En fecha / No pagado",
    chip: "Por cobrar",
    dot: "bg-state-overdue",
    text: "text-destructive",
    card: "bg-destructive-soft/60 shadow-[inset_0_0_0_1px_hsl(var(--state-overdue)/0.2)]",
  },
  emit: {
    label: "Factura emitida",
    chip: "Factura emitida",
    dot: "bg-state-invoiced",
    text: "text-invoice",
    card: "bg-invoice-soft/60 shadow-[inset_0_0_0_1px_hsl(var(--state-invoiced)/0.22)]",
  },
  noem: {
    label: "Factura no emitida",
    chip: "Factura no emitida",
    dot: "bg-state-pending",
    text: "text-warning",
    card: "bg-warning-soft/60 shadow-[inset_0_0_0_1px_hsl(var(--state-pending)/0.28)]",
  },
  wait: {
    label: "No en fecha",
    chip: "No en fecha",
    dot: "bg-state-upcoming",
    text: "text-info",
    card: "bg-info-soft/60 shadow-[inset_0_0_0_1px_hsl(var(--state-upcoming)/0.25)]",
  },
};

/** Orden de las tarjetas de montos. */
export const CLAVES: EstadoClave[] = ["paid", "over", "emit", "noem", "wait"];
/** Orden del filtro de píldoras. */
export const CLAVES_FILTRO: EstadoClave[] = ["paid", "over", "wait", "noem", "emit"];
