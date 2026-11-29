import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import ActionBar from "@/components/layout/ActionBar";
import PageShell from "@/components/layout/PageShell";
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
  estadoBadgeClass,
  siguientePaso,
  type Prospecto,
} from "@/features/prospectos/types";
import { cn } from "@/lib/utils";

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

/** Detalle y edición de un prospecto (reemplaza al popup de edición). */
const ProspectoDetalle = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { base: LISTA, isSeller, vendedorId } = useProspectosScope();
  const { data, isLoading } = useProspecto(id);
  // El vendedor solo puede abrir sus propios prospectos.
  const prospecto = data && isSeller && data.vendedor_id !== vendedorId ? null : data;
  const actualizar = useActualizarProspecto();
  const [confirmarSalida, setConfirmarSalida] = useState(false);

  const form = useForm<ProspectoFormValues>({ resolver: zodResolver(prospectoSchema) });
  const estadoFormulario = useWatch({ control: form.control, name: "estado_contacto" }) ?? "";
  const { isDirty } = form.formState;

  useEffect(() => {
    if (prospecto) form.reset(aFormulario(prospecto));
  }, [prospecto, form]);

  const volver = () => {
    if (isDirty) setConfirmarSalida(true);
    else navigate(LISTA);
  };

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

  const shell = (children: React.ReactNode) => (
    <PageShell title={isSeller ? "Mis prospectos" : "Prospectos"} description="Detalle del prospecto" className="space-y-4 md:p-6">{children}</PageShell>
  );

  if (isLoading) {
    return shell(
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Cargando prospecto...
      </div>
    );
  }

  if (!prospecto) {
    return shell(
      <div className="py-20 text-center">
        <p className="text-sm text-muted-foreground">No se encontró el prospecto.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate(LISTA)}>Volver a prospectos</Button>
      </div>
    );
  }

  const estadoGuardado = prospecto.estado_contacto ?? "";

  return shell(
    <Form {...form}>
      <form onSubmit={onGuardar} className="space-y-4">
        <ActionBar
          onBack={volver}
          title={prospecto.communityname}
          subtitle={
            <span className="flex items-center gap-2">
              <Badge className={cn("font-medium", estadoBadgeClass(estadoGuardado))}>{ESTADO_LABEL[estadoGuardado] ?? estadoGuardado}</Badge>
              {isDirty && <span className="text-xs">Cambios sin guardar</span>}
            </span>
          }
          actions={
            <>
              <Button type="button" variant="outline" disabled={!isDirty || actualizar.isPending} onClick={() => form.reset(aFormulario(prospecto))}>
                Cancelar
              </Button>
              <Button type="submit" disabled={!isDirty || actualizar.isPending} className="gap-2">
                {actualizar.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Guardar cambios
              </Button>
            </>
          }
        />

        {confirmarSalida && isDirty && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3">
            <p className="flex items-center gap-2 text-sm text-foreground">
              <AlertTriangle className="h-4 w-4 shrink-0 text-warning" />
              Tienes cambios sin guardar. ¿Salir sin guardarlos?
            </p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setConfirmarSalida(false)}>Seguir editando</Button>
              <Button type="button" variant="destructive" size="sm" onClick={() => navigate(LISTA)}>Salir sin guardar</Button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_320px]">
          <ProspectoInfoCard control={form.control} />
          <div className="flex flex-col gap-4 md:col-span-2 xl:col-span-1">
            <ProspectoRegistroCard prospecto={prospecto} />
            <div className="flex-1">
              <ProspectoEstadoCard
                control={form.control}
                estadoGuardado={estadoGuardado}
                estadoFormulario={estadoFormulario}
                onSiguientePaso={onSiguientePaso}
                pending={actualizar.isPending}
              />
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
};

export default ProspectoDetalle;
