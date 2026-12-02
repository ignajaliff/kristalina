import { addMonths, format } from "date-fns";

export type MetodoCobro = "Inmediato" | "Emisión de Factura";

export interface ConfiguracionPagos {
  fechaPrimeraFactura: string;
  metodoCobro: MetodoCobro;
  diaPago?: number;
}

// Estado del formulario de configuración de pagos (día como texto mientras se escribe).
export interface ConfiguracionPagosValue {
  fechaPrimeraFactura: string;
  metodoCobro: MetodoCobro;
  diaPago: string;
}

export const CONFIGURACION_PAGOS_INICIAL: ConfiguracionPagosValue = {
  fechaPrimeraFactura: "",
  metodoCobro: "Inmediato",
  diaPago: "",
};

/** Devuelve la configuración lista para generar los pagos, o null si falta algo. */
export const configuracionPagosValida = (value: ConfiguracionPagosValue): ConfiguracionPagos | null => {
  const diaPagoNum = parseInt(value.diaPago);
  const diaPagoValido = diaPagoNum >= 1 && diaPagoNum <= 31;
  const puedeConfirmar = !!value.fechaPrimeraFactura && (value.metodoCobro !== "Inmediato" || diaPagoValido);
  if (!puedeConfirmar) return null;
  return {
    fechaPrimeraFactura: value.fechaPrimeraFactura,
    metodoCobro: value.metodoCobro,
    ...(value.metodoCobro === "Inmediato" ? { diaPago: diaPagoNum } : {}),
  };
};

/** Generate all monthly payment records for the contract duration.
 * Mes 1 uses fechaPrimeraFactura as-is. With "Emisión de Factura" it also goes
 * through the invoice flow (emitir factura → confirmar pago), like every other month.
 * Months 2+:
 *   - "Inmediato": fall on the chosen `diaPago` of each month (clamped to the last
 *     day of the month). Defaults to the 1st if no day was provided.
 *   - "Emisión de Factura": always the 1st of each subsequent month.
 * For "Emisión de Factura" method, months 2+ get additional tracking fields.
 */
export const generatePagosJson = (
  fechaPrimeraFactura: string,
  metodoCobro: MetodoCobro,
  montoRenting: number,
  duracionMeses: number,
  diaPago?: number
) => {
  const pagos = [];

  // Mes 1: use the exact first invoice date. Con "Emisión de Factura" también pasa por
  // emitir factura (antes se cobraba directo con es_inmediato: true; cambiado el 2026-12-02).
  pagos.push({
    mes: 1,
    fecha_pago: fechaPrimeraFactura,
    monto: montoRenting,
    pagado: false,
    factura_url: null,
    fecha_pago_real: null,
    ...(metodoCobro === "Emisión de Factura" ? { fecha_emision: null, fecha_confirmacion: null, es_inmediato: false } : {}),
  });

  // Months 2+: always 1st of each subsequent month
  const firstDate = new Date(fechaPrimeraFactura + "T00:00:00");
  for (let i = 1; i < duracionMeses; i++) {
    const mesDate = addMonths(firstDate, i);
    // "Inmediato" with a chosen day uses that day (clamped to the month's last day);
    // otherwise fall back to the 1st of the month.
    let diaDelMes = 1;
    if (metodoCobro === "Inmediato" && diaPago && diaPago >= 1) {
      const ultimoDiaMes = new Date(mesDate.getFullYear(), mesDate.getMonth() + 1, 0).getDate();
      diaDelMes = Math.min(diaPago, ultimoDiaMes);
    }
    const fechaPago = new Date(mesDate.getFullYear(), mesDate.getMonth(), diaDelMes);

    pagos.push({
      mes: i + 1,
      fecha_pago: format(fechaPago, "yyyy-MM-dd"),
      monto: montoRenting,
      pagado: false,
      factura_url: null,
      fecha_pago_real: null,
      ...(metodoCobro === "Emisión de Factura" ? { fecha_emision: null, fecha_confirmacion: null, es_inmediato: false } : {}),
    });
  }
  return pagos;
};

/**
 * Monto mensual del renting y cantidad de pagos que salen del presupuesto aceptado.
 * Es la misma fórmula que usa la migración a Gestión (`migrateToGestion`), para que
 * la vista previa del calendario muestre exactamente lo que se va a generar.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- JSON heredado sin tipo
export const resumenRenting = (datosPresupuesto: any) => {
  const datos = datosPresupuesto || {};
  const totalDeptos = datos.presupuesto_total_deptos || 0;
  const descuentoPct = datos.descuento_porcentaje || 0;
  const montoRenting = totalDeptos - (totalDeptos * descuentoPct) / 100;
  const duracionMeses = datos.anos_contrato ? parseInt(datos.anos_contrato) * 12 : 60;
  return { montoRenting, duracionMeses };
};
