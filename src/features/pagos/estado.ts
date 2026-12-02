import { parseISO, getMonth, getYear } from "date-fns";
import type { GestionItem, PagoRecord } from "./types";

// Compute dynamic status based on today's date, metodo_cobro, and pago state
export const computeEstado = (pago: PagoRecord, metodoCobro: string): string => {
  if (pago.pagado) return "Mes pagado";

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [year, month, day] = pago.fecha_pago.split("-").map(Number);
  const fechaPago = new Date(year, month - 1, day);

  // For "Emisión de Factura" method
  if (metodoCobro === "Emisión de Factura" && !pago.es_inmediato) {
    // If invoice was emitted
    if (pago.fecha_emision) {
      // Check if we've passed to the next month without payment
      const emisionDate = new Date(pago.fecha_emision + "T00:00:00");
      const nextMonth1st = new Date(emisionDate.getFullYear(), emisionDate.getMonth() + 1, 1);
      if (today >= nextMonth1st) {
        return "En fecha/No pagado"; // Overdue - emitted but not paid by next month
      }
      return "Factura Emitida";
    }
    // Ventana de emisión: se abre el día 28 del mes ANTERIOR a la fecha de pago.
    // Ahí el equipo ya puede emitir la factura del mes siguiente (y se dispara el
    // recordatorio por email). Antes era el 1° del propio mes (fecha_pago).
    const ventanaEmision = new Date(fechaPago.getFullYear(), fechaPago.getMonth() - 1, 28);
    if (today >= ventanaEmision) {
      return "Factura no Emitida";
    }
    return "No en fecha";
  }

  // For "Inmediato" method (and legacy first payments of Emisión de Factura saved with es_inmediato: true)
  return today >= fechaPago ? "En fecha/No pagado" : "No en fecha";
};

export const getRelevantPago = (
  item: GestionItem,
  monthFilter: string,
  yearFilter: number
): { pago: PagoRecord | null; estadoDisplay: string } => {
  const pagos: PagoRecord[] = Array.isArray(item.pagos)
    ? [...item.pagos].sort((a, b) => a.mes - b.mes)
    : [];

  if (pagos.length === 0) {
    return { pago: null, estadoDisplay: item.estadopago };
  }

  if (monthFilter === "all") {
    const nextPending = pagos.find(p => !p.pagado);
    if (!nextPending) {
      return { pago: pagos[pagos.length - 1], estadoDisplay: "Mes pagado" };
    }
    return {
      pago: nextPending,
      estadoDisplay: computeEstado(nextPending, item.metodo_cobro),
    };
  }

  const month = parseInt(monthFilter);
  const targetPago = pagos.find(p => {
    try {
      const d = parseISO(p.fecha_pago + "T00:00:00");
      return getMonth(d) === month && getYear(d) === yearFilter;
    } catch {
      return false;
    }
  });

  if (!targetPago) return { pago: null, estadoDisplay: "Sin pago" };

  return {
    pago: targetPago,
    estadoDisplay: computeEstado(targetPago, item.metodo_cobro),
  };
};
