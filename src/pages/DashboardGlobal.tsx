import { useMemo } from "react";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import AvisosUrgentesCard from "@/features/dashboard/components/AvisosUrgentesCard";
import EconomiaCard from "@/features/dashboard/components/EconomiaCard";
import { FechaChip } from "@/features/dashboard/components/Figuras";
import PipelineCard from "@/features/dashboard/components/PipelineCard";
import ProximasFechasCard from "@/features/dashboard/components/ProximasFechasCard";
import ServicioCard from "@/features/dashboard/components/ServicioCard";
import { avisosUrgentes, type ServicioGlobal } from "@/features/dashboard/global";
import { COMERCIAL_VACIO, useComercialDashboard, useGestionDashboard } from "@/features/dashboard/hooks/useDashboardData";
import { alertasDePago, cobradoPorMes, proximasFechas, RESUMEN_VACIO, resumenDelMes } from "@/features/dashboard/metrics";
import { SERVICIOS } from "@/features/servicios/servicios";

const RUTAS_K1 = { pagos: "/admin/gestion", presupuestos: "/admin/presupuestos" };
const ORDEN_URGENCIA = { alta: 0, media: 1, baja: 2 };

/**
 * Panel global (ruta /admin/global, primera pantalla del administrador): los tres servicios juntos,
 * sin priorizar ningún color. Hoy solo Kristalina K-1 tiene datos; Klean y Katharos aparecen vacíos.
 */
const DashboardGlobal = () => {
  const gestion = useGestionDashboard();
  const comercial = useComercialDashboard();

  const { servicios, avisos, fechas } = useMemo(() => {
    const items = gestion.data ?? [];
    const comercialK1 = comercial.data ?? COMERCIAL_VACIO;
    const mesesVacios = cobradoPorMes([]);
    const lista: ServicioGlobal[] = SERVICIOS.map((servicio) =>
      servicio.id === "k1"
        ? { servicio, resumen: resumenDelMes(items), edificios: items.length, comercial: comercialK1, meses: cobradoPorMes(items), sinDatos: false }
        : { servicio, resumen: RESUMEN_VACIO, edificios: 0, comercial: COMERCIAL_VACIO, meses: mesesVacios, sinDatos: true }
    );
    return {
      servicios: lista,
      avisos: avisosUrgentes(SERVICIOS[0], alertasDePago(items), comercialK1, RUTAS_K1).sort((a, b) => ORDEN_URGENCIA[a.urgencia] - ORDEN_URGENCIA[b.urgencia]),
      fechas: proximasFechas(items),
    };
  }, [gestion.data, comercial.data]);

  return (
    <PageShell title="Panel global" hideServiceChip mobileTitle="Kristalina" actions={<FechaChip />}>
      {gestion.isLoading ? (
        <PageState variant="loading" title="Cargando el panel..." />
      ) : gestion.isError ? (
        <PageState variant="error" title="No se pudo cargar el panel" description="Recarga la página para volver a intentarlo." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <EconomiaCard servicios={servicios} className="md:col-span-12 xl:col-span-7" />
          <AvisosUrgentesCard avisos={avisos} className="md:col-span-12 xl:col-span-5" />
          {servicios.map((s, i) => (
            <ServicioCard key={s.servicio.id} datos={s} className="md:col-span-6 xl:col-span-4" style={{ animationDelay: `${240 + i * 70}ms` }} />
          ))}
          <PipelineCard servicios={servicios} className="md:col-span-12 xl:col-span-7" />
          <ProximasFechasCard fechas={fechas} className="md:col-span-12 xl:col-span-5" />
        </div>
      )}
    </PageShell>
  );
};

export default DashboardGlobal;
