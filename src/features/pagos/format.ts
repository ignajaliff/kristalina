import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import type { GestionItem } from "./types";

export const formatPaymentDate = (dateString: string) => {
  try {
    return format(parseISO(dateString + "T00:00:00"), "dd 'de' MMMM, yyyy", { locale: es });
  } catch {
    return dateString;
  }
};

/** Fecha corta para tablas e historial: "5 nov 2026" (o "5 nov" sin año). */
export const formatFechaCorta = (dateString: string, conAnio = true) => {
  try {
    return format(parseISO(dateString + "T00:00:00"), conAnio ? "d MMM yyyy" : "d MMM", { locale: es });
  } catch {
    return dateString;
  }
};

/** Monto en la moneda del presupuesto del edificio (UF o pesos). */
export const formatMonto = (item: Pick<GestionItem, "data_presupuesto">, monto: number | null | undefined) => {
  if (!monto) return "N/A";
  const moneda = item.data_presupuesto?.datos_presupuesto?.moneda;
  if (moneda === "UF") return `${Number(monto).toFixed(2)} UF`;
  return `$${Number(monto).toLocaleString()}`;
};
