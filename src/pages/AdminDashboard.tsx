import { useMemo } from "react";
import ServiceDashboard from "@/features/dashboard/components/ServiceDashboard";
import { avisosDeServicio } from "@/features/dashboard/avisos";
import { COMERCIAL_VACIO, useActividadReciente, useComercialDashboard, useGestionDashboard } from "@/features/dashboard/hooks/useDashboardData";
import { kpisDeServicio } from "@/features/dashboard/kpis";
import { alertasDePago, resumenDelMes, tiposDeEdificio } from "@/features/dashboard/metrics";
import { getServicio } from "@/features/servicios/servicios";

const RUTA_PAGOS = "/admin/gestion";

/** Dashboard de Kristalina K-1 (ruta /admin): avisos, ingresos del mes, tipos de edificio e indicadores con datos reales. */
const AdminDashboard = () => {
  const servicio = getServicio("k1");
  const gestion = useGestionDashboard();
  const comercial = useComercialDashboard();
  const actividad = useActividadReciente();

  const { resumen, alertas, tipos } = useMemo(() => {
    const items = gestion.data ?? [];
    return { resumen: resumenDelMes(items), alertas: alertasDePago(items), tipos: tiposDeEdificio(items) };
  }, [gestion.data]);

  return (
    <ServiceDashboard
      logo={{ src: servicio.logo, alt: servicio.nombre, alto: 40 }}
      avisos={avisosDeServicio(alertas, RUTA_PAGOS, false)}
      resumen={resumen}
      tipos={tipos}
      kpis={kpisDeServicio(comercial.data ?? COMERCIAL_VACIO, gestion.data?.length ?? 0)}
      actividades={actividad.data}
      rutaPagos={RUTA_PAGOS}
      cargando={gestion.isLoading}
      error={gestion.isError}
    />
  );
};

export default AdminDashboard;
