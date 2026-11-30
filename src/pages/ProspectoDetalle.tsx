import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SearchX } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import ExitDialog from "@/components/layout/ExitDialog";
import { useExitGuard } from "@/components/layout/useExitGuard";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import StatusPill from "@/components/layout/StatusPill";
import UnsavedBar from "@/components/layout/UnsavedBar";
import ProspectoEstadoCard from "@/features/prospectos/components/ProspectoEstadoCard";
import ProspectoInfoCard from "@/features/prospectos/components/ProspectoInfoCard";
import ProspectoRegistroCard from "@/features/prospectos/components/ProspectoRegistroCard";
import { useActualizarProspecto, useProspecto } from "@/features/prospectos/hooks/useProspectos";
import { useProspectosScope } from "@/features/prospectos/hooks/useProspectosScope";
import { prospectoSchema, type ProspectoFormValues } from "@/features/prospectos/schema";
import {
  ESTADO_LABEL,
  camposProspectoFaltantes,
  contactosAdicionales,
  estadoTone,
  siguientePaso,
  type Prospecto,
} from "@/features/prospectos/types";

const aFormulario = (p: Prospecto): ProspectoFormValues => ({
  communityname: p.communityname ?? "",
  buildingaddress: p.buildingaddress ?? "",
  comuna: p.comuna ?? "",
  region: p.region ?? "",
  buildingtype: p.buildingtype ?? "",
  units: p.units ?? 0,
  nombre_portero: p.nombre_portero ?? "",
  notas: p.notas ?? "",
  adminname: p.adminname ?? "",
  adminemail: p.adminemail ?? "",
  managementcompany: p.managementcompany ?? "",
  additional_at: contactosAdicionales(p.additional_at),
  estado_contacto: p.estado_contacto ?? "",
});

const vacioANull = (v?: string) => (v?.trim() ? v.trim() : null);

const aCambios = (v: ProspectoFormValues) => ({
  communityname: v.communityname.trim(),
  buildingaddress: vacioANull(v.buildingaddress),
  comuna: vacioANull(v.comuna),
  region: vacioANull(v.region),
  buildingtype: v.buildingtype,
  units: v.units,
  nombre_portero: vacioANull(v.nombre_portero),
  notas: vacioANull(v.notas),
  adminname: v.adminname.trim(),
  adminemail: v.adminemail.trim(),
  managementcompany: vacioANull(v.managementcompany),
  additional_at: v.additional_at as unknown as Prospecto["additional_at"],
  estado_contacto: v.estado_contacto,
});

/** Detalle y edición de un prospecto, en una sola pantalla. */
const ProspectoDetalle = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { base: LISTA, isSeller, vendedorId } = useProspectosScope();
  const { data, isLoading } = useProspecto(id);
  // El vendedor solo puede abrir sus propios prospectos.
  const prospecto = data && isSeller && data.vendedor_id !== vendedorId ? null : data;
  const actualizar = useActualizarProspecto();

  const form = useForm<ProspectoFormValues>({ resolver: zodResolver(prospectoSchema) });
  const estadoFormulario = useWatch({ control: form.control, name: "estado_contacto" }) ?? "";
  const { isDirty } = form.formState;
  const guard = useExitGuard(isDirty);

  useEffect(() => {
    if (prospecto) form.reset(aFormulario(prospecto));
  }, [prospecto, form]);

  const seccion = isSeller ? "Mis prospectos" : "Prospectos";
  const volver = () => guard.salir(() => navigate(LISTA));

  const guardar = (values: ProspectoFormValues, extra?: { estado_contacto?: string }) =>
    actualizar.mutateAsync({ id: id!, cambios: { ...aCambios(values), ...extra } }).then(() => {
      form.reset({ ...values, ...extra });
    });

  const onGuardar = form.handleSubmit(async (values) => {
    try {
      await guardar(values);
      toast({ title: "Cambios guardados", description: "El prospecto se actualizó correctamente." });
    } catch {
      toast({ title: "Error", description: "No se pudieron guardar los cambios.", variant: "destructive" });
    }
  });

  // "Guardar y salir" del aviso: si el formulario no valida, se queda en la página mostrando los errores.
  const onGuardarYSalir = form.handleSubmit(
    async (values) => {
      try {
        await guardar(values);
        toast({ title: "Cambios guardados", description: "El prospecto se actualizó correctamente." });
        navigate(LISTA);
      } catch {
        guard.cancelar();
        toast({ title: "Error", description: "No se pudieron guardar los cambios.", variant: "destructive" });
      }
    },
    () => {
      guard.cancelar();
      toast({ title: "Revisa los datos", description: "Hay campos con errores; corrígelos para poder guardar.", variant: "destructive" });
    }
  );

  const onSiguientePaso = form.handleSubmit(async (values) => {
    const faltantes = camposProspectoFaltantes(values);
    if (faltantes.length > 0) {
      toast({ title: "Faltan datos para avanzar", description: `Completa: ${faltantes.join(", ")}.`, variant: "destructive" });
      return;
    }
    const paso = siguientePaso(values.estado_contacto);
    if (!paso) return;
    try {
      if (paso.estado === "Presupuesto Enviado") {
        if (isDirty) await guardar(values);
        navigate(`${LISTA}/${id}/presupuesto`);
        return;
      }
      await guardar(values, { estado_contacto: paso.estado });
      toast({ title: "Primer contacto confirmado", description: "El prospecto pasó a segundo contacto." });
    } catch {
      toast({ title: "Error", description: "No se pudo actualizar el prospecto.", variant: "destructive" });
    }
  });

  if (isLoading || !prospecto) {
    return (
      <PageShell title="Detalle del prospecto" onBack={() => navigate(LISTA)} backLabel="Volver a prospectos" breadcrumb={[seccion, "Detalle del prospecto"]}>
        {isLoading ? (
          <PageState variant="loading" title="Cargando prospecto..." />
        ) : (
          <PageState
            icon={SearchX}
            title="No se encontró el prospecto"
            description="Puede que se haya eliminado o que no tengas acceso a este registro."
            action={
              <Button variant="outline" onClick={() => navigate(LISTA)}>
                Volver a prospectos
              </Button>
            }
          />
        )}
      </PageShell>
    );
  }

  const estadoGuardado = prospecto.estado_contacto ?? "";

  return (
    <PageShell
      fit
      title={prospecto.communityname}
      onBack={volver}
      backLabel="Volver a prospectos"
      breadcrumb={[seccion, "Detalle del prospecto"]}
      status={
        <StatusPill tone={estadoTone(estadoGuardado)} size="md">
          {ESTADO_LABEL[estadoGuardado] ?? estadoGuardado}
        </StatusPill>
      }
    >
      <Form {...form}>
        <form
          onSubmit={onGuardar}
          className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_300px] lg:grid-rows-[minmax(0,1fr)]"
        >
          {/* Entre lg y xl las dos tarjetas van apiladas y esta columna hace scroll; desde xl van lado a lado y el scroll es de cada tarjeta. */}
          <div className="grid content-start gap-4 lg:-m-px lg:min-h-0 lg:auto-rows-max lg:overflow-y-auto lg:p-px xl:auto-rows-auto xl:grid-cols-2 xl:grid-rows-[minmax(0,1fr)] xl:content-stretch xl:overflow-visible">
            <ProspectoInfoCard control={form.control} />
          </div>
          <div className="flex flex-col gap-4 lg:-m-px lg:min-h-0 lg:overflow-y-auto lg:p-px">
            <ProspectoRegistroCard prospecto={prospecto} />
            <ProspectoEstadoCard
              control={form.control}
              estadoGuardado={estadoGuardado}
              estadoFormulario={estadoFormulario}
              onSiguientePaso={onSiguientePaso}
              pending={actualizar.isPending}
            />
          </div>
        </form>
      </Form>

      {/* En un portal: el contenedor animado de PageShell atrapa a los elementos `fixed` y la barra quedaría al final de la página. */}
      <UnsavedBar show={isDirty} onSave={onGuardar} saving={actualizar.isPending} />

      <ExitDialog
        open={guard.abierto}
        onClose={guard.cancelar}
        description={`Hiciste cambios en ${prospecto.communityname} que todavía no se guardaron.`}
        onSave={onGuardarYSalir}
        saving={actualizar.isPending}
        onDiscard={guard.continuar}
      />
    </PageShell>
  );
};

export default ProspectoDetalle;
