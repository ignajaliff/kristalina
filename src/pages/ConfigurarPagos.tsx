import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import FinalActionCard from "@/components/layout/FinalActionCard";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import CalendarioPagosCard from "@/features/contratos/components/CalendarioPagosCard";
import MetodoCobroCard from "@/features/contratos/components/MetodoCobroCard";
import { flagsContrato, formDeContrato } from "@/features/contratos/estados";
import { useModificarContrato, type EstadosContratoForm } from "@/features/contratos/hooks/useModificarContrato";
import { CONFIGURACION_PAGOS_INICIAL, configuracionPagosValida, resumenRenting } from "@/features/contratos/pagos";
import InfoStrip from "@/features/presupuestos/components/InfoStrip";
import { usePresupuestosScope, useRegistro } from "@/features/presupuestos/hooks/useRegistros";
import { datosPresupuesto, formatFecha, formatMonto } from "@/features/presupuestos/registro";

/**
 * Configuración de pagos: último paso del contrato. Al confirmar se guardan los estados
 * del contrato, se generan todos los pagos y el cliente pasa a Gestión de edificios
 * (la misma operación que antes se hacía desde "Modificar estados").
 */
const ConfigurarPagos = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { base } = usePresupuestosScope();
  const { registro, isLoading } = useRegistro(id);
  const [pagos, setPagos] = useState(CONFIGURACION_PAGOS_INICIAL);
  const [intentado, setIntentado] = useState(false);

  const modificar = useModificarContrato(() => {
    queryClient.invalidateQueries({ queryKey: ["presupuestos"] });
    navigate(base);
  });

  const detalle = `${base}/${id}`;
  const crumb = (nombre?: string) => ["Presupuestos y contratos", ...(nombre ? [nombre] : []), "Configuración de pagos"];
  const contrato = registro?.contrato ?? null;
  // Estados marcados en el detalle (todavía sin guardar); al recargar se usan los guardados.
  const form: EstadosContratoForm | null = (location.state as { form?: EstadosContratoForm } | null)?.form ?? (contrato ? formDeContrato(contrato) : null);

  if (isLoading) {
    return (
      <PageShell title="Configuración de pagos" onBack={() => navigate(detalle)} breadcrumb={crumb()}>
        <PageState variant="loading" title="Cargando contrato..." />
      </PageShell>
    );
  }

  if (!registro || !contrato || !form || !flagsContrato(form).instOk) {
    return (
      <PageShell title="Configuración de pagos" onBack={() => navigate(registro ? detalle : base)} breadcrumb={crumb(registro?.quote.communityname)}>
        <PageState
          icon={CalendarClock}
          title={registro ? "Todavía no se pueden configurar los pagos" : "No se encontró el contrato"}
          description={
            registro
              ? "Primero marca el contrato como firmado y la instalación como completada, cada uno con su fecha."
              : "Puede que el cliente ya esté en Gestión de edificios."
          }
          action={
            <Button variant="outline" onClick={() => navigate(registro ? detalle : base)}>
              {registro ? "Volver al detalle" : "Volver a presupuestos y contratos"}
            </Button>
          }
        />
      </PageShell>
    );
  }

  const { quote } = registro;
  const datos = datosPresupuesto(quote);
  // Mismo origen que usa la migración: el presupuesto del prospecto.
  const { montoRenting, duracionMeses } = resumenRenting(quote.datos_presupuesto);
  const configuracion = configuracionPagosValida(pagos);
  const pending = modificar.isPending;
  const dia = parseInt(pagos.diaPago);

  const confirmar = () => {
    if (!configuracion) {
      setIntentado(true);
      return;
    }
    modificar.mutate({ contrato, form, pagos: configuracion });
  };

  return (
    <PageShell
      fit
      title="Configuración de pagos"
      onBack={() => !pending && navigate(detalle, { state: { form } })}
      backLabel="Volver al detalle"
      breadcrumb={crumb(quote.communityname)}
    >
      <InfoStrip
        items={[
          { label: "Contrato firmado", value: formatFecha(form.fecha_contrato_firmado) },
          { label: "Instalación completada", value: formatFecha(form.fecha_instalacion_equipos) },
          { label: "Duración", value: `${datos.anos ? `${datos.anos} años · ` : ""}${duracionMeses} pagos` },
          { label: "Renting mensual", value: formatMonto(montoRenting, datos.moneda), hint: datos.descuento ? `Total ${formatMonto(datos.total, datos.moneda)} con ${datos.descuento}% de descuento` : undefined },
        ]}
      />

      <div className="grid gap-4 lg:min-h-0 lg:flex-1 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] xl:grid-rows-[minmax(0,1fr)]">
        <MetodoCobroCard value={pagos} onChange={setPagos} disabled={pending} mostrarFaltantes={intentado} />
        <CalendarioPagosCard value={pagos} montoRenting={montoRenting} duracionMeses={duracionMeses} />
      </div>

      <FinalActionCard
        title={`Confirmar la configuración de pagos de ${quote.communityname}`}
        checks={[
          { label: "Fecha de la primera factura", ok: !!pagos.fechaPrimeraFactura },
          { label: "Método de cobro", ok: true },
          ...(pagos.metodoCobro === "Inmediato" ? [{ label: "Día de pago", ok: dia >= 1 && dia <= 31 }] : []),
        ]}
        buttonLabel="Confirmar y generar pagos"
        loadingLabel="Generando pagos..."
        loading={pending}
        disabled={!configuracion}
        onClick={confirmar}
      />
    </PageShell>
  );
};

export default ConfigurarPagos;
