import { getRelevantPago } from "./estado";
import { CLAVES, estadoUi, type EstadoClave } from "./estadoUi";
import type { GestionItem, PagoRecord } from "./types";

/** Una fila de la lista: el edificio, su pago del período y el estado calculado (igual que antes). */
export interface FilaPago {
  item: GestionItem;
  pago: PagoRecord | null;
  estadoDisplay: string;
}

/** Período elegido: un mes (0–11) de un año, o "all" = próximo pago pendiente de cada edificio. */
export interface Periodo {
  mes: number | "all";
  anio: number;
}

export const periodoActual = (): Periodo => ({ mes: new Date().getMonth(), anio: new Date().getFullYear() });

/** Mueve el período `delta` meses, cruzando de año si hace falta. Desde "all" parte del mes actual. */
export const moverPeriodo = (p: Periodo, delta: number): Periodo => {
  const hoy = new Date();
  const base = p.mes === "all" ? new Date(hoy.getFullYear(), hoy.getMonth() + delta, 1) : new Date(p.anio, p.mes + delta, 1);
  return { mes: base.getMonth(), anio: base.getFullYear() };
};

/**
 * Filas del período con la misma regla que la lista anterior:
 * `getRelevantPago` por edificio y, si se eligió un mes, solo los que tienen pago ese mes.
 */
export const filasDelPeriodo = (items: GestionItem[], periodo: Periodo): FilaPago[] => {
  const monthFilter = periodo.mes === "all" ? "all" : String(periodo.mes);
  return items
    .map((item) => ({ item, ...getRelevantPago(item, monthFilter, periodo.anio) }))
    .filter((fila) => monthFilter === "all" || fila.pago);
};

/** Pagos del edificio ordenados por mes. */
export const pagosOrdenados = (item: GestionItem): PagoRecord[] => (Array.isArray(item.pagos) ? [...item.pagos].sort((a, b) => a.mes - b.mes) : []);

/** Próximo pago sin pagar (o el último si están todos pagados). */
export const proximoPago = (pagos: PagoRecord[]): PagoRecord | null => pagos.find((p) => !p.pagado) ?? pagos[pagos.length - 1] ?? null;

export const esUF =(item: Pick<GestionItem, "data_presupuesto">) => item.data_presupuesto?.datos_presupuesto?.moneda === "UF";

export interface TotalEstado {
  n: number;
  pesos: number;
  uf: number;
}

export interface ResumenPeriodo {
  total: number;
  porEstado: Record<EstadoClave, TotalEstado>;
}

/** Cantidad de edificios y dinero de cada estado. Pesos y UF se suman por separado. */
export const resumenDe = (filas: FilaPago[]): ResumenPeriodo => {
  const porEstado = Object.fromEntries(CLAVES.map((k) => [k, { n: 0, pesos: 0, uf: 0 }])) as Record<EstadoClave, TotalEstado>;
  for (const { item, pago, estadoDisplay } of filas) {
    const clave = estadoUi(estadoDisplay).clave;
    if (!clave) continue;
    const monto = Number(pago?.monto ?? item.monto_renting ?? 0) || 0;
    porEstado[clave].n += 1;
    if (esUF(item)) porEstado[clave].uf += monto;
    else porEstado[clave].pesos += monto;
  }
  return { total: filas.length, porEstado };
};

/** Mismo formato que `formatMonto`, para sumas. */
export const formatPesos = (monto: number) => `$${Number(monto).toLocaleString()}`;
export const formatUF = (monto: number) => `${Number(monto).toFixed(2)} UF`;

/** Días transcurridos desde la fecha de pago (0 si es hoy o futura). */
export const diasDesde = (fechaPago: string): number => {
  const [y, m, d] = fechaPago.split("-").map(Number);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return Math.max(0, Math.floor((hoy.getTime() - new Date(y, m - 1, d).getTime()) / 86400000));
};
