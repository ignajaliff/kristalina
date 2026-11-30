import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import type { PillTone } from "@/components/layout/StatusPill";
import { computeEstado } from "@/features/pagos/estado";
import type { PagoRecord } from "../types";

// Presentación de los pagos en las páginas internas del edificio (Pago del mes y Cargar factura).
// El estado se calcula con la misma función que usa Gestión de pagos.

const ESTADO_UI: Record<string, { tone: PillTone; label: string; text: string }> = {
  "Mes pagado": { tone: "success", label: "Mes pagado", text: "text-success" },
  "En fecha/No pagado": { tone: "danger", label: "En fecha / No pagado", text: "text-destructive" },
  "No en fecha": { tone: "info", label: "No en fecha", text: "text-info" },
  "Factura no Emitida": { tone: "warning", label: "Factura no emitida", text: "text-warning" },
  "Factura Emitida": { tone: "invoice", label: "Factura emitida", text: "text-invoice" },
};

/** Estado detallado de un pago (uno de los cinco estados del sistema). */
export const estadoDePago = (pago: PagoRecord, metodoCobro?: string | null) => computeEstado(pago, metodoCobro || "Inmediato");

/** Tono de la píldora, etiqueta y clase de texto de un estado de pago. */
export const estadoPagoUi = (estado: string) => ESTADO_UI[estado] ?? { tone: "neutral" as PillTone, label: estado, text: "text-foreground" };

/** "28 nov 2026". Acepta fechas (yyyy-mm-dd) o fechas con hora. */
export const fechaCorta = (v?: string | null) => {
  if (!v) return "—";
  try {
    return format(parseISO(`${String(v).slice(0, 10)}T00:00:00`), "d MMM yyyy", { locale: es });
  } catch {
    return String(v);
  }
};

/** "28 nov 2026, 14:30" para marcas de tiempo. */
export const fechaHoraCorta = (v?: string | null) => {
  if (!v) return "—";
  const d = new Date(v);
  return isNaN(d.getTime()) ? String(v) : format(d, "d MMM yyyy, HH:mm", { locale: es });
};

/** Texto del método de cobro del edificio. */
export const metodoCobroLabel = (metodo?: string | null) => ((metodo || "Inmediato") === "Inmediato" ? "Inmediato" : "Emisión de factura");

/** Tamaño de archivo en KB (mínimo 1). */
export const pesoArchivo = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;
