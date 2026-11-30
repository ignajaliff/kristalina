import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import ExitDialog from "@/components/layout/ExitDialog";
import { useExitGuard } from "@/components/layout/useExitGuard";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import StatusPill from "@/components/layout/StatusPill";
import UnsavedBar from "@/components/layout/UnsavedBar";
import { useToast } from "@/hooks/use-toast";
import ContratoPasosCard from "@/features/contratos/components/ContratoPasosCard";
import { CONTRATO_FIRMADO, EQUIPOS_EN_ESPERA, flagsContrato, formDeContrato, mismoForm } from "@/features/contratos/estados";
import { INSTALACION_COMPLETADA, useModificarContrato, type EstadosContratoForm } from "@/features/contratos/hooks/useModificarContrato";
import EtapasTimeline, { type PasoTimeline } from "@/features/presupuestos/components/EtapasTimeline";
import ResumenRegistroCard from "@/features/presupuestos/components/ResumenRegistroCard";
import { usePresupuestosScope, useRegistro } from "@/features/presupuestos/hooks/useRegistros";
import { ETAPAS, etapaDe, formatFecha, hoyISO, type Etapa, type Registro } from "@/features/presupuestos/registro";

/** Al llegar desde "Marcar firmado" o "Registrar instalación" de la lista, ese paso viene marcado (sin guardar). */
const conPaso = (form: EstadosContratoForm, paso?: Etapa): EstadosContratoForm => {
  if (paso === "firma") return { ...form, estado_contrato: CONTRATO_FIRMADO, fecha_contrato_firmado: form.fecha_contrato_firmado || hoyISO() };
  if (paso === "instalacion") return { ...form, estado_equipos: INSTALACION_COMPLETADA, fecha_instalacion_equipos: form.fecha_instalacion_equipos || hoyISO() };
  return form;
};

const pasosDe = ({ quote, contrato, tienePresupuesto }: Registro): PasoTimeline[] => {
  const firmado = !!contrato && contrato.estado_contrato === CONTRATO_FIRMADO && !!contrato.fecha_contrato_firmado;
  const instalado = !!contrato && contrato.estado_equipos === INSTALACION_COMPLETADA;
  return [
    { label: "Presupuesto enviado", fecha: tienePresupuesto ? formatFecha(quote.created_at) : "—", done: true },
    { label: "Presupuesto aceptado", fecha: quote.status === "Aceptado" ? formatFecha(quote.fecha_aprobacion) : "Pendiente", done: quote.status === "Aceptado" },
    { label: "Contrato firmado", fecha: firmado ? formatFecha(contrato.fecha_contrato_firmado) : "Pendiente", done: firmado },
    {
      label: "Equipos instalados",
      fecha: instalado ? formatFecha(contrato.fecha_instalacion_equipos) : contrato?.estado_equipos === EQUIPOS_EN_ESPERA ? "En espera" : "Pendiente",
      done: instalado,
    },
  ];
};

/** Detalle unificado: línea de tiempo, contrato por pasos (firma → instalación → pagos) y resumen. */
const PresupuestoDetalle = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { base, isSeller } = usePresupuestosScope();
  const { registro, isLoading } = useRegistro(id);
  const contrato = registro?.contrato ?? null;

  const [edicion, setEdicion] = useState<EstadosContratoForm | null>(null);
  // Estado de navegación: paso marcado desde la lista, o los estados sin guardar al volver de "Configuración de pagos".
  const inicial = useRef((location.state as { paso?: Etapa; form?: EstadosContratoForm } | null) ?? {});
  const trasGuardar = useRef<(() => void) | null>(null);

  const enviado = useRef<EstadosContratoForm | null>(null);

  const modificar = useModificarContrato(() => {
    // Refleja lo guardado de inmediato (la barra "Cambios sin guardar" se oculta) y vuelve a consultar.
    const guardados = enviado.current;
    if (guardados) {
      queryClient.setQueryData<Registro | null>(["presupuestos", "registro", id], (previo) =>
        previo?.contrato
          ? {
              ...previo,
              contrato: {
                ...previo.contrato,
                estado_contrato: guardados.estado_contrato,
                estado_equipos: guardados.estado_equipos,
                fecha_contrato_firmado: guardados.fecha_contrato_firmado || null,
                fecha_instalacion_equipos: guardados.fecha_instalacion_equipos || null,
              },
            }
          : previo
      );
    }
    queryClient.invalidateQueries({ queryKey: ["presupuestos"] });
    trasGuardar.current?.();
    trasGuardar.current = null;
  });

  // Carga (y recarga tras guardar) los estados guardados del contrato.
  const guardado = contrato ? formDeContrato(contrato) : null;
  const claveGuardado = contrato ? `${contrato.id}|${Object.values(guardado!).join("|")}` : "";
  useEffect(() => {
    if (!contrato) return;
    const base = formDeContrato(contrato);
    setEdicion(isSeller ? base : inicial.current.form ?? conPaso(base, inicial.current.paso));
    inicial.current = {};
    // eslint-disable-next-line react-hooks/exhaustive-deps -- depende de los valores guardados, no de la referencia
  }, [claveGuardado, isSeller]);

  // Hasta que carga la edición se muestran los estados guardados.
  const form = edicion ?? guardado;
  const dirty = !isSeller && !!form && !!guardado && !mismoForm(form, guardado);
  const guard = useExitGuard(dirty);

  if (isLoading) {
    return (
      <PageShell title="Presupuestos y contratos" onBack={() => navigate(base)} breadcrumb={["Presupuestos y contratos", "Detalle"]}>
        <PageState variant="loading" title="Cargando registro..." />
      </PageShell>
    );
  }

  if (!registro) {
    return (
      <PageShell title="Presupuestos y contratos" onBack={() => navigate(base)} breadcrumb={["Presupuestos y contratos", "Detalle"]}>
        <PageState
          icon={FileText}
          title="No se encontró el registro"
          description="Puede que el cliente ya esté en Gestión de edificios."
          action={<Button variant="outline" onClick={() => navigate(base)}>Volver a presupuestos y contratos</Button>}
        />
      </PageShell>
    );
  }

  const etapa = etapaDe(registro);
  const flags = form ? flagsContrato(form) : null;
  // La instalación completada no se guarda sola: se confirma con la configuración de pagos.
  const completa = !!flags?.instOk;
  const pending = modificar.isPending;
  const nombre = registro.quote.communityname || "este cliente";

  const guardar = (despues?: () => void) => {
    if (!contrato || !form || !flags || completa) return;
    if (flags.bloqueo) {
      toast({ title: "No se puede guardar todavía", description: `${flags.bloqueo}.`, variant: "destructive" });
      return;
    }
    trasGuardar.current = despues ?? null;
    enviado.current = form;
    modificar.mutate({ contrato, form });
  };

  return (
    <PageShell
      fit
      title={registro.quote.communityname || "Presupuesto"}
      onBack={() => !pending && guard.salir(() => navigate(base))}
      backLabel="Volver a presupuestos y contratos"
      breadcrumb={["Presupuestos y contratos", "Detalle"]}
      status={<StatusPill tone={ETAPAS[etapa].tone} size="md">{ETAPAS[etapa].label}</StatusPill>}
    >
      <EtapasTimeline
        pasos={pasosDe(registro)}
        action={
          etapa === "enviado" &&
          registro.tienePresupuesto && (
            <Button type="button" onClick={() => navigate(`${base}/${registro.id}/aceptar`)} className="h-[46px] rounded-[14px] px-5 text-[14.5px] shadow-glow-sm">
              Aceptar presupuesto
              <ArrowRight strokeWidth={2} />
            </Button>
          )
        }
      />

      <div className="grid gap-4 lg:min-h-0 lg:flex-1 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:grid-rows-[minmax(0,1fr)]">
        <ContratoPasosCard
          contrato={contrato}
          form={form}
          flags={flags}
          onChange={(cambios) => form && setEdicion({ ...form, ...cambios })}
          onConfigurarPagos={() => navigate(`${base}/${registro.id}/pagos`, { state: { form } })}
          readOnly={isSeller}
          disabled={pending}
          sinContrato={
            etapa === "enviado"
              ? "Acepta el presupuesto para crear el contrato y empezar a controlar la firma y la instalación."
              : "El presupuesto figura como aceptado, pero no se encontró su contrato."
          }
        />
        <ResumenRegistroCard registro={registro} conContrato={!isSeller} />
      </div>

      <UnsavedBar show={dirty && !completa} onSave={() => guardar()} saving={pending} label={flags?.bloqueo || "Cambios sin guardar"} />

      <ExitDialog
        open={guard.abierto}
        onClose={guard.cancelar}
        description={
          completa
            ? `Marcaste la instalación de ${nombre}. Para guardarla falta configurar los pagos.`
            : `Cambiaste los estados del contrato de ${nombre} y todavía no se guardaron.`
        }
        onSave={completa || flags?.bloqueo ? undefined : () => guardar(guard.continuar)}
        saving={pending}
        onDiscard={guard.continuar}
      />
    </PageShell>
  );
};

export default PresupuestoDetalle;
