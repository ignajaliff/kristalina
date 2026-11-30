import { differenceInMinutes, format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

/** Pesos y UF nunca se suman entre sí: cada total los lleva por separado. */
export interface Montos {
  clp: number;
  uf: number;
}

export const SIN_MONTO: Montos = { clp: 0, uf: 0 };

export const sumarMontos = (a: Montos, b: Montos): Montos => ({ clp: a.clp + b.clp, uf: a.uf + b.uf });

export const formatClp = (n: number) => `$${Math.round(n).toLocaleString("es-CL")}`;

export const formatUf = (n: number) => `${n.toLocaleString("es-CL", { maximumFractionDigits: 2 })} UF`;

/** "$340.000", "4,2 UF" o "$340.000 + 4,2 UF" según qué monedas tenga el total. */
export const formatMontos = (m: Montos) => {
  if (m.clp && m.uf) return `${formatClp(m.clp)} + ${formatUf(m.uf)}`;
  if (m.uf) return formatUf(m.uf);
  return formatClp(m.clp);
};

/** Pesos abreviados para ejes de gráfico: "$11,3 M", "$840 mil". */
export const formatClpCorto = (n: number) => {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toLocaleString("es-CL", { maximumFractionDigits: 1 })} M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000).toLocaleString("es-CL")} mil`;
  return formatClp(n);
};

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Lunes 30 de noviembre, 2026" */
export const hoyTexto = (fecha = new Date()) => mayuscula(format(fecha, "EEEE d 'de' MMMM, yyyy", { locale: es }));

/** "Noviembre 2026" */
export const mesTexto = (fecha = new Date()) => mayuscula(format(fecha, "MMMM yyyy", { locale: es }));

/** "Hace 12 min", "Hace 3 h", "Hace 2 d" */
export const haceCorto = (timestamp: string) => {
  const minutos = Math.max(differenceInMinutes(new Date(), parseISO(timestamp)), 0);
  if (minutos < 60) return `Hace ${minutos} min`;
  if (minutos < 1440) return `Hace ${Math.floor(minutos / 60)} h`;
  return `Hace ${Math.floor(minutos / 1440)} d`;
};

/** Fecha local a partir de "YYYY-MM-DD" (sin corrimiento por zona horaria). */
export const fechaLocal = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

export const plural = (n: number, uno: string, varios: string) => (n === 1 ? uno : varios);
