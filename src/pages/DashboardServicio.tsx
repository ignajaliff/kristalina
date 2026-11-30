import { Navigate, useParams } from "react-router-dom";
import ServiceDashboard from "@/features/dashboard/components/ServiceDashboard";
import { avisosDeServicio } from "@/features/dashboard/avisos";
import { COMERCIAL_VACIO } from "@/features/dashboard/hooks/useDashboardData";
import { kpisDeServicio } from "@/features/dashboard/kpis";
import { ALERTAS_VACIAS, RESUMEN_VACIO, tiposDeEdificio } from "@/features/dashboard/metrics";
import { SERVICIOS } from "@/features/servicios/servicios";

/**
 * Dashboard de Kristalina Klean o Katharos (ruta /admin/servicio/:servicio).
 * Estos servicios todavía no tienen datos en el sistema: se muestra el mismo panel, en su color, vacío.
 */
const DashboardServicio = () => {
  const { servicio: id } = useParams<{ servicio: string }>();
  const servicio = SERVICIOS.find((s) => s.id === id && !s.tieneModulos);
  if (!servicio) return <Navigate to="/admin" replace />;

  return (
    <ServiceDashboard
      key={servicio.id}
      logo={{ src: servicio.logo, alt: servicio.nombre, alto: servicio.id === "klean" ? 42 : 30 }}
      avisos={avisosDeServicio(ALERTAS_VACIAS, null, true)}
      resumen={RESUMEN_VACIO}
      tipos={tiposDeEdificio([])}
      kpis={kpisDeServicio(COMERCIAL_VACIO, 0).map((k) => ({ ...k, descripcion: "Sin datos todavía" }))}
      actividades={[]}
      sinDatos
    />
  );
};

export default DashboardServicio;
