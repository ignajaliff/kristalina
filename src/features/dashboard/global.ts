import { Hourglass, Receipt, TriangleAlert, type LucideIcon } from "lucide-react";
import type { Servicio, ServicioId } from "@/features/servicios/servicios";
import { formatMontos, plural } from "./format";
import type { ComercialResumen } from "./hooks/useDashboardData";
import type { AlertasPago, MesCobrado, ResumenMes } from "./metrics";

/** Lo que el panel global necesita saber de cada servicio. */
export interface ServicioGlobal {
  servicio: Servicio;
  resumen: ResumenMes;
  edificios: number;
  comercial: ComercialResumen;
  /** Cobrado en cada uno de los últimos meses. */
  meses: MesCobrado[];
  /** El servicio todavía no tiene datos en el sistema. */
  sinDatos: boolean;
}

/** Colores fijos por servicio para el panel global: sobre grafito (claro) y sobre blanco (barra). */
export const COLOR_GLOBAL: Record<ServicioId, { enOscuro: string; barra: string; texto: string; tinte: string; marca: string }> = {
  k1: { enOscuro: "bg-k1-chart", barra: "bg-k1", texto: "text-k1", tinte: "bg-k1-soft", marca: "bg-gradient-to-br from-k1-from to-k1-to" },
  klean: { enOscuro: "bg-klean-from", barra: "bg-klean-chart", texto: "text-klean", tinte: "bg-klean-soft", marca: "bg-gradient-to-br from-klean-from to-klean-to" },
  katharos: { enOscuro: "bg-katharos-from", barra: "bg-katharos", texto: "text-katharos", tinte: "bg-katharos-soft", marca: "bg-gradient-to-br from-katharos-from to-katharos-to" },
};

export type Urgencia = "alta" | "media" | "baja";

export interface AvisoUrgente {
  id: string;
  servicio: Servicio;
  urgencia: Urgencia;
  titulo: string;
  detalle: string;
  icono: LucideIcon;
  to: string;
}

/** Avisos de un servicio ordenados por urgencia: pagos vencidos, facturas por emitir y presupuestos sin respuesta. */
export const avisosUrgentes = (
  servicio: Servicio,
  alertas: AlertasPago,
  comercial: ComercialResumen,
  rutas: { pagos: string; presupuestos: string }
): AvisoUrgente[] => {
  const { vencidos, facturasPorEmitir } = alertas;
  const avisos: AvisoUrgente[] = [];

  if (vencidos.edificios > 0) {
    const dias = vencidos.diasMasAntiguo ?? 0;
    avisos.push({
      id: `${servicio.id}-vencidos`,
      servicio,
      urgencia: "alta",
      titulo: `${vencidos.edificios} ${plural(vencidos.edificios, "edificio con pago vencido", "edificios con pago vencido")}`,
      detalle: `${formatMontos(vencidos.montos)} · el más antiguo ${dias <= 0 ? "venció hoy" : `hace ${dias} ${plural(dias, "día", "días")}`}`,
      icono: TriangleAlert,
      to: rutas.pagos,
    });
  }
  if (facturasPorEmitir.n > 0) {
    avisos.push({
      id: `${servicio.id}-facturas`,
      servicio,
      urgencia: "media",
      titulo: `${facturasPorEmitir.n} ${plural(facturasPorEmitir.n, "factura por emitir", "facturas por emitir")}`,
      detalle: "La ventana de emisión se abre el día 28 del mes anterior al pago",
      icono: Receipt,
      to: rutas.pagos,
    });
  }
  if (comercial.presupuestosSinRespuesta > 0) {
    const n = comercial.presupuestosSinRespuesta;
    avisos.push({
      id: `${servicio.id}-sin-respuesta`,
      servicio,
      urgencia: "baja",
      titulo: `${n} ${plural(n, "presupuesto sin respuesta", "presupuestos sin respuesta")}`,
      detalle: "Enviados hace más de 15 días",
      icono: Hourglass,
      to: rutas.presupuestos,
    });
  }
  return avisos;
};
