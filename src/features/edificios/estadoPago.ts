import type { PagoRecord } from "./types";

// Estado resumido para la columna gestion.estadopago, que SOLO admite estos 3
// valores (los estados detallados como "Factura no Emitida" se calculan dinámicamente
// en la interfaz a partir de los pagos, no se guardan acá).
export const computeEstadoColumna = (pagos: PagoRecord[]): "No en fecha" | "En fecha/No pagado" | "Mes pagado" => {
  const nextPending = [...pagos].sort((a, b) => a.mes - b.mes).find(p => !p.pagado);
  if (!nextPending) return "Mes pagado";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [year, month, day] = nextPending.fecha_pago.split("-").map(Number);
  const fechaPago = new Date(year, month - 1, day);
  return today >= fechaPago ? "En fecha/No pagado" : "No en fecha";
};
