import { addMonths, differenceInCalendarDays, format, startOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { computeEstado, getRelevantPago } from "@/features/pagos/estado";
import type { GestionItem, PagoRecord } from "@/features/pagos/types";
import { TIPOS_EDIFICIO } from "@/features/prospectos/types";
import { fechaLocal, SIN_MONTO, sumarMontos, type Montos } from "./format";

/** Monto de un pago en la moneda del presupuesto del edificio. */
const montoDe = (item: GestionItem, monto: number | null | undefined): Montos => {
  const valor = Number(monto) || 0;
  return item.data_presupuesto?.datos_presupuesto?.moneda === "UF" ? { clp: 0, uf: valor } : { clp: valor, uf: 0 };
};

const pagosDe = (item: GestionItem): PagoRecord[] => (Array.isArray(item.pagos) ? item.pagos : []);

export interface Grupo {
  /** Cantidad de pagos (uno por edificio en el mes). */
  n: number;
  /** De esos pagos, cuántos están en UF (el resto, en pesos). */
  nUf: number;
  montos: Montos;
}

export const GRUPO_VACIO: Grupo = { n: 0, nUf: 0, montos: SIN_MONTO };

const sumarAGrupo = (g: Grupo, montos: Montos): Grupo => ({ n: g.n + 1, nUf: g.nUf + (montos.uf > 0 ? 1 : 0), montos: sumarMontos(g.montos, montos) });

export const sumarGrupos = (a: Grupo, b: Grupo): Grupo => ({ n: a.n + b.n, nUf: a.nUf + b.nUf, montos: sumarMontos(a.montos, b.montos) });

/** Monto promedio por pago, en cada moneda por separado. */
export const promedioPorPago = (g: Grupo): Montos => ({
  clp: g.n - g.nUf > 0 ? g.montos.clp / (g.n - g.nUf) : 0,
  uf: g.nUf > 0 ? g.montos.uf / g.nUf : 0,
});

export interface ResumenMes {
  /** Todos los pagos que vencen en el mes. */
  total: Grupo;
  pagado: Grupo;
  /** No en fecha, factura no emitida o factura emitida: todavía no vence. */
  porCobrar: Grupo;
  /** En fecha / No pagado. */
  vencido: Grupo;
}

export const RESUMEN_VACIO: ResumenMes = { total: GRUPO_VACIO, pagado: GRUPO_VACIO, porCobrar: GRUPO_VACIO, vencido: GRUPO_VACIO };

export const sumarResumenes = (lista: ResumenMes[]): ResumenMes =>
  lista.reduce<ResumenMes>(
    (acc, r) => ({
      total: sumarGrupos(acc.total, r.total),
      pagado: sumarGrupos(acc.pagado, r.pagado),
      porCobrar: sumarGrupos(acc.porCobrar, r.porCobrar),
      vencido: sumarGrupos(acc.vencido, r.vencido),
    }),
    RESUMEN_VACIO
  );

/** Pagos del mes de `fecha`, agrupados con la misma lógica de estado que Gestión de pagos. */
export const resumenDelMes = (items: GestionItem[], fecha = new Date()): ResumenMes =>
  items.reduce<ResumenMes>((acc, item) => {
    const { pago, estadoDisplay } = getRelevantPago(item, String(fecha.getMonth()), fecha.getFullYear());
    if (!pago) return acc;
    const montos = montoDe(item, pago.monto);
    const grupo = estadoDisplay === "Mes pagado" ? "pagado" : estadoDisplay === "En fecha/No pagado" ? "vencido" : "porCobrar";
    return { ...acc, total: sumarAGrupo(acc.total, montos), [grupo]: sumarAGrupo(acc[grupo], montos) };
  }, RESUMEN_VACIO);

/**
 * Avance de cobro. Si todo está en una sola moneda se mide en dinero;
 * si hay pesos y UF mezclados (no se pueden sumar) se mide en cantidad de pagos.
 */
export const avanceDeCobro = (parte: Grupo, total: Grupo): { pct: number; base: "dinero" | "pagos" } => {
  const { clp, uf } = total.montos;
  if (clp > 0 && uf === 0) return { pct: (parte.montos.clp / clp) * 100, base: "dinero" };
  if (uf > 0 && clp === 0) return { pct: (parte.montos.uf / uf) * 100, base: "dinero" };
  return { pct: total.n > 0 ? (parte.n / total.n) * 100 : 0, base: "pagos" };
};

export interface AlertasPago {
  vencidos: { edificios: number; pagos: number; montos: Montos; diasMasAntiguo: number | null; nombres: string[] };
  facturasPorEmitir: { n: number; nombres: string[] };
}

export const ALERTAS_VACIAS: AlertasPago = {
  vencidos: { edificios: 0, pagos: 0, montos: SIN_MONTO, diasMasAntiguo: null, nombres: [] },
  facturasPorEmitir: { n: 0, nombres: [] },
};

/** Pagos vencidos y facturas por emitir en todos los meses (no solo el actual). */
export const alertasDePago = (items: GestionItem[], hoy = new Date()): AlertasPago => {
  const vencidos = new Set<string>();
  const porEmitir: string[] = [];
  let montos = SIN_MONTO;
  let pagosVencidos = 0;
  let diasMasAntiguo: number | null = null;

  items.forEach((item) => {
    const nombre = item.communityname || "Sin nombre";
    pagosDe(item).forEach((pago) => {
      if (pago.pagado) return;
      const estado = computeEstado(pago, item.metodo_cobro);
      if (estado === "En fecha/No pagado") {
        vencidos.add(nombre);
        pagosVencidos += 1;
        montos = sumarMontos(montos, montoDe(item, pago.monto));
        const dias = differenceInCalendarDays(hoy, fechaLocal(pago.fecha_pago));
        if (diasMasAntiguo === null || dias > diasMasAntiguo) diasMasAntiguo = dias;
      } else if (estado === "Factura no Emitida") {
        porEmitir.push(nombre);
      }
    });
  });

  return {
    vencidos: { edificios: vencidos.size, pagos: pagosVencidos, montos, diasMasAntiguo, nombres: [...vencidos] },
    facturasPorEmitir: { n: porEmitir.length, nombres: porEmitir },
  };
};

export interface MesCobrado {
  etiqueta: string;
  montos: Montos;
  actual: boolean;
}

/** Lo cobrado (pagos confirmados) en cada uno de los últimos `meses`, según el mes al que corresponde el pago. */
export const cobradoPorMes = (items: GestionItem[], meses = 6, hoy = new Date()): MesCobrado[] =>
  Array.from({ length: meses }, (_, i) => {
    const mes = addMonths(new Date(hoy.getFullYear(), hoy.getMonth(), 1), i - (meses - 1));
    const etiqueta = format(mes, "MMM", { locale: es }).replace(".", "");
    const montos = items.reduce<Montos>(
      (acc, item) =>
        pagosDe(item).reduce((sub, pago) => {
          if (!pago.pagado) return sub;
          const f = fechaLocal(pago.fecha_pago);
          return f.getMonth() === mes.getMonth() && f.getFullYear() === mes.getFullYear() ? sumarMontos(sub, montoDe(item, pago.monto)) : sub;
        }, acc),
      SIN_MONTO
    );
    return { etiqueta: etiqueta.charAt(0).toUpperCase() + etiqueta.slice(1), montos, actual: i === meses - 1 };
  });

export interface TipoEdificio {
  label: string;
  n: number;
}

/** Edificios en gestión por tipo, en el orden del selector de tipo de edificio. */
export const tiposDeEdificio = (items: GestionItem[]): TipoEdificio[] => {
  const conocidos = TIPOS_EDIFICIO.map((t) => ({ label: t.label, n: items.filter((i) => i.buildingtype === t.value).length }));
  const otros = items.length - conocidos.reduce((a, t) => a + t.n, 0);
  return otros > 0 ? [...conocidos, { label: "Otro", n: otros }] : conocidos;
};

export interface ProximaFecha {
  fecha: Date;
  titulo: string;
  /** true: fecha del sistema (ventana de emisión, recordatorio); false: cobranza de K-1. */
  general: boolean;
}

/** Próximos vencimientos de pago y fechas fijas de facturación (día 28 y día 1). */
export const proximasFechas = (items: GestionItem[], hoy = new Date(), max = 5): ProximaFecha[] => {
  const inicio = startOfDay(hoy);
  const porDia = new Map<string, string[]>();
  items.forEach((item) =>
    pagosDe(item).forEach((pago) => {
      if (pago.pagado || fechaLocal(pago.fecha_pago) < inicio) return;
      porDia.set(pago.fecha_pago, [...(porDia.get(pago.fecha_pago) ?? []), item.communityname || "Sin nombre"]);
    })
  );
  const cobranza: ProximaFecha[] = [...porDia.entries()].map(([dia, nombres]) => ({
    fecha: fechaLocal(dia),
    titulo: nombres.length === 1 ? `Vence el pago de ${nombres[0]}` : `Vencen ${nombres.length} pagos`,
    general: false,
  }));

  // Reglas fijas del sistema: el 28 se abre la emisión de facturas del mes siguiente y,
  // junto con el día 1, sale el recordatorio automático de facturación.
  const proximo = (dia: number) => {
    const esteMes = new Date(inicio.getFullYear(), inicio.getMonth(), dia);
    return esteMes >= inicio ? esteMes : new Date(inicio.getFullYear(), inicio.getMonth() + 1, dia);
  };
  const dia28 = proximo(28);
  const fijas: ProximaFecha[] = [
    { fecha: dia28, titulo: `Se abre la emisión de facturas de ${format(addMonths(dia28, 1), "MMMM", { locale: es })}`, general: true },
    { fecha: proximo(1), titulo: "Recordatorio automático de facturación", general: true },
  ];

  return [...cobranza, ...fijas].sort((a, b) => a.fecha.getTime() - b.fecha.getTime()).slice(0, max);
};
