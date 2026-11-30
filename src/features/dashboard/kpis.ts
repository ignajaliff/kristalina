import { Building2, CircleCheckBig, FileText, UserPlus } from "lucide-react";
import type { ComercialResumen } from "./hooks/useDashboardData";
import type { Kpi } from "./components/KpiCard";

/** Los cuatro indicadores del pie del dashboard de un servicio. */
export const kpisDeServicio = (comercial: ComercialResumen, edificiosEnGestion: number): Kpi[] => [
  { label: "Nuevos clientes", descripcion: "Ingresados este mes", icono: UserPlus, valor: comercial.nuevosClientes },
  { label: "Presupuestos enviados", descripcion: "Pendientes de respuesta", icono: FileText, valor: comercial.presupuestosEnviados },
  { label: "Presupuestos aceptados", descripcion: "Con contrato en curso", icono: CircleCheckBig, valor: comercial.presupuestosAceptados },
  { label: "Edificios en gestión", descripcion: "Instalados y con pagos", icono: Building2, valor: edificiosEnGestion },
];
