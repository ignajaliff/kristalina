import { CircleCheckBig, FileText, Send, TrendingUp, Users } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import { useAuth } from "@/contexts/AuthContext";
import ActividadCard from "@/features/dashboard/components/ActividadCard";
import AvisosHero, { type AvisoSlide } from "@/features/dashboard/components/AvisosHero";
import ConversionCard from "@/features/dashboard/components/ConversionCard";
import { FechaChip } from "@/features/dashboard/components/Figuras";
import { KpiRow, type Kpi } from "@/features/dashboard/components/KpiCard";
import { plural } from "@/features/dashboard/format";
import type { Actividad } from "@/features/dashboard/hooks/useDashboardData";
import { useSellerDashboard, type PresupuestoVendedor } from "@/features/dashboard/hooks/useSellerDashboard";
import { getServicio } from "@/features/servicios/servicios";

const RUTA_PROSPECTOS = "/seller/clientes";
const RUTA_PRESUPUESTOS = "/seller/presupuestos";

const aActividad = (lista: PresupuestoVendedor[], aceptado: boolean): Actividad[] =>
  lista.slice(0, 5).map((p) => ({
    id: p.id,
    titulo: aceptado ? "Aceptado" : "Enviado",
    detalle: p.prospectos?.communityname ?? "Sin nombre",
    timestamp: p.created_at,
    tono: aceptado ? "success" : "primary",
    icono: aceptado ? "aceptado" : "enviado",
  }));

/** Dashboard del vendedor: su actividad de ventas en Kristalina K-1 (sin economía global). */
const SellerDashboardMain = () => {
  const { userProfile } = useAuth();
  const servicio = getServicio("k1");
  const { data, isLoading, isError } = useSellerDashboard(userProfile?.id);

  const clientes = data?.clientes ?? 0;
  const enviados = data?.enviados ?? [];
  const aceptados = data?.aceptados ?? [];
  const tasa = enviados.length > 0 ? Math.round((aceptados.length / enviados.length) * 100) : 0;

  const avisos: AvisoSlide[] = [
    {
      cifra: String(clientes),
      titulo: plural(clientes, "prospecto en seguimiento", "prospectos en seguimiento"),
      texto: "Confirma el primer contacto o envíales el presupuesto desde Prospectos.",
      cta: { label: "Ver prospectos", to: RUTA_PROSPECTOS },
      icono: Users,
      resumen: `${clientes} ${plural(clientes, "prospecto", "prospectos")}`,
      resumenDetalle: "En primer o segundo contacto",
    },
    {
      cifra: String(enviados.length),
      titulo: plural(enviados.length, "presupuesto esperando respuesta", "presupuestos esperando respuesta"),
      texto: "Haz seguimiento a los presupuestos enviados y márcalos como aceptados cuando el cliente confirme.",
      cta: { label: "Ver presupuestos", to: RUTA_PRESUPUESTOS },
      icono: Send,
      resumen: `${enviados.length} ${plural(enviados.length, "presupuesto enviado", "presupuestos enviados")}`,
      resumenDetalle: "Pendientes de respuesta",
    },
  ];

  const kpis: Kpi[] = [
    { label: "Clientes", descripcion: "En seguimiento", icono: Users, valor: clientes },
    { label: "Presupuestos enviados", descripcion: "Total enviados", icono: FileText, valor: enviados.length },
    { label: "Presupuestos aceptados", descripcion: "Total aceptados", icono: CircleCheckBig, valor: aceptados.length },
    { label: "Tasa de conversión", descripcion: "Aceptados sobre enviados", icono: TrendingUp, valor: tasa, texto: `${tasa}%` },
  ];

  return (
    <PageShell
      title="Panel de control"
      description="Resumen de tu actividad de ventas"
      mobileTitle={servicio.nombre}
      hideServiceChip
      leading={<img src={servicio.logo} alt={servicio.nombre} style={{ height: 40 }} className="mb-2 block w-auto" />}
      actions={<FechaChip />}
    >
      {isLoading ? (
        <PageState variant="loading" title="Cargando el panel..." />
      ) : isError ? (
        <PageState variant="error" title="No se pudo cargar el panel" description="Recarga la página para volver a intentarlo." />
      ) : (
        <>
          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-4">
              <AvisosHero slides={avisos} etiqueta="Tu actividad" style={{ animationDelay: "50ms" }} />
              <ActividadCard
                titulo="Presupuestos enviados recientes"
                descripcion="Los últimos que enviaste y siguen sin respuesta"
                vacio="No hay presupuestos enviados"
                actividades={aActividad(enviados, false)}
                style={{ animationDelay: "190ms" }}
              />
            </div>
            <div className="flex min-w-0 flex-col gap-4">
              <ConversionCard enviados={enviados.length} aceptados={aceptados.length} to={RUTA_PRESUPUESTOS} style={{ animationDelay: "120ms" }} />
              <ActividadCard
                titulo="Presupuestos aceptados recientes"
                descripcion="Los últimos que aceptaron tus clientes"
                vacio="No hay presupuestos aceptados"
                actividades={aActividad(aceptados, true)}
                className="[&_li>span:nth-of-type(2)]:hidden"
                style={{ animationDelay: "260ms" }}
              />
            </div>
          </div>
          <KpiRow kpis={kpis} />
        </>
      )}
    </PageShell>
  );
};

export default SellerDashboardMain;
