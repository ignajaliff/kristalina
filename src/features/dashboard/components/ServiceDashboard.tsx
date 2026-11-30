import type { ReactNode } from "react";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import { mesTexto } from "../format";
import type { Actividad } from "../hooks/useDashboardData";
import type { ResumenMes, TipoEdificio } from "../metrics";
import ActividadCard from "./ActividadCard";
import AvisosHero, { type AvisoSlide } from "./AvisosHero";
import { FechaChip } from "./Figuras";
import IngresosCard from "./IngresosCard";
import { KpiRow, type Kpi } from "./KpiCard";
import TipoEdificioCard from "./TipoEdificioCard";

interface ServiceDashboardProps {
  /** Logo del servicio sobre el título. */
  logo: { src: string; alt: string; alto: number };
  avisos: AvisoSlide[];
  resumen: ResumenMes;
  tipos: TipoEdificio[];
  kpis: Kpi[];
  actividades?: Actividad[];
  /** Ruta de Gestión de pagos (solo si el servicio la tiene). */
  rutaPagos?: string;
  sinDatos?: boolean;
  cargando?: boolean;
  error?: boolean;
  /** Contenido extra bajo los indicadores. */
  children?: ReactNode;
}

/** Dashboard de un servicio: toda la página toma su color (lo pone el layout según la ruta). */
const ServiceDashboard = ({ logo, avisos, resumen, tipos, kpis, actividades, rutaPagos, sinDatos, cargando, error, children }: ServiceDashboardProps) => (
  <PageShell
    title="Panel de control"
    mobileTitle={logo.alt}
    hideServiceChip
    leading={<img src={logo.src} alt={logo.alt} style={{ height: logo.alto }} className="mb-2 block w-auto" />}
    actions={<FechaChip />}
  >
    {cargando ? (
      <PageState variant="loading" title="Cargando el panel..." />
    ) : error ? (
      <PageState variant="error" title="No se pudo cargar el panel" description="Recarga la página para volver a intentarlo." />
    ) : (
      <>
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-4">
            <AvisosHero slides={avisos} style={{ animationDelay: "50ms" }} />
            <ActividadCard
              actividades={actividades}
              vacio={sinDatos ? "Sin datos todavía" : undefined}
              style={{ animationDelay: "190ms" }}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <IngresosCard mes={mesTexto()} resumen={resumen} to={rutaPagos} sinDatos={sinDatos} style={{ animationDelay: "120ms" }} />
            <TipoEdificioCard tipos={tipos} style={{ animationDelay: "260ms" }} />
          </div>
        </div>
        <KpiRow kpis={kpis} />
        {children}
      </>
    )}
  </PageShell>
);

export default ServiceDashboard;
