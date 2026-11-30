import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

interface ConPresupuesto {
  data_presupuesto: unknown;
}

/** Moneda del presupuesto del edificio ("UF" o pesos). */
export const monedaDe = (item: ConPresupuesto): string | undefined =>
  (item.data_presupuesto as { datos_presupuesto?: { moneda?: string } } | null)?.datos_presupuesto?.moneda;

/** Monto en la moneda indicada, con formato chileno. "—" si no hay valor. */
export const formatMonto = (moneda: string | undefined, valor: number | string | null | undefined): string => {
  if (valor == null || valor === "") return "—";
  const n = Number(valor).toLocaleString("es-CL");
  return moneda === "UF" ? `${n} UF` : `$${n}`;
};

const aFecha = (iso: string) => parseISO(`${iso.slice(0, 10)}T00:00:00`);

/** "5 jun 2026". Acepta fechas `YYYY-MM-DD` o ISO completas. */
export const fechaCorta = (iso: string | null | undefined): string => {
  if (!iso) return "—";
  try {
    return format(aFecha(iso), "d MMM yyyy", { locale: es });
  } catch {
    return iso;
  }
};

/** Mes en grande y "Día N · año" para la lista de reportes. */
export const fechaReporte = (iso: string): { mes: string; detalle: string } => {
  try {
    const d = parseISO(iso);
    const mes = format(d, "MMMM", { locale: es });
    return { mes: mes.charAt(0).toUpperCase() + mes.slice(1), detalle: `Día ${format(d, "d")} · ${format(d, "yyyy")}` };
  } catch {
    return { mes: iso, detalle: "" };
  }
};
