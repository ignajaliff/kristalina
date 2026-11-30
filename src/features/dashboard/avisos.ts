import { CircleCheckBig, Receipt, TriangleAlert } from "lucide-react";
import { formatMontos, plural } from "./format";
import type { AlertasPago } from "./metrics";
import type { AvisoSlide } from "./components/AvisosHero";

/** Avisos del carrusel de un servicio a partir de sus pagos vencidos y facturas por emitir. */
export const avisosDeServicio = (alertas: AlertasPago, rutaPagos: string | null, sinDatos: boolean): AvisoSlide[] => {
  if (sinDatos) {
    return [
      {
        cifra: "0",
        titulo: "avisos pendientes",
        texto: "Este servicio todavía no tiene datos cargados en el sistema.",
        icono: CircleCheckBig,
        resumen: "Sin avisos",
        resumenDetalle: "Sin datos todavía",
      },
    ];
  }

  const { vencidos, facturasPorEmitir } = alertas;
  const slides: AvisoSlide[] = [];

  if (vencidos.edificios > 0) {
    slides.push({
      cifra: String(vencidos.edificios),
      titulo: plural(vencidos.edificios, "edificio con pago vencido", "edificios con pago vencido"),
      texto: `${plural(vencidos.edificios, "Suma", "Suman")} ${formatMontos(vencidos.montos)}. Confirma el pago o reenvía el aviso desde Gestión de pagos.`,
      cta: rutaPagos ? { label: "Ver pagos vencidos", to: rutaPagos } : undefined,
      icono: TriangleAlert,
      resumen: `${vencidos.pagos} ${plural(vencidos.pagos, "pago vencido", "pagos vencidos")}`,
      resumenDetalle: `${formatMontos(vencidos.montos)} pendientes`,
    });
  }

  if (facturasPorEmitir.n > 0) {
    slides.push({
      cifra: String(facturasPorEmitir.n),
      titulo: plural(facturasPorEmitir.n, "factura por emitir", "facturas por emitir"),
      texto: "La ventana de emisión se abre el día 28 del mes anterior a cada pago. Emite las facturas desde Gestión de pagos.",
      cta: rutaPagos ? { label: "Emitir facturas", to: rutaPagos } : undefined,
      icono: Receipt,
      resumen: `${facturasPorEmitir.n} ${plural(facturasPorEmitir.n, "factura por emitir", "facturas por emitir")}`,
      resumenDetalle: "Ventana abierta desde el 28",
    });
  }

  if (slides.length === 0) {
    slides.push({
      cifra: "0",
      titulo: "avisos pendientes",
      texto: "No hay pagos vencidos ni facturas por emitir. Todo al día.",
      cta: rutaPagos ? { label: "Ver gestión de pagos", to: rutaPagos } : undefined,
      icono: CircleCheckBig,
      resumen: "Todo al día",
      resumenDetalle: "Sin pagos vencidos",
    });
  }

  return slides;
};
