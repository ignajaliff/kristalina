import { useEffect, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Building2, CalendarDays } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import ExitDialog from "@/components/layout/ExitDialog";
import { useExitGuard } from "@/components/layout/useExitGuard";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import UnsavedBar from "@/components/layout/UnsavedBar";
import { fieldErrorClass } from "@/components/layout/styles";
import EstadoPagoBadge from "@/features/pagos/components/EstadoPagoBadge";
import EstadoTransicion from "@/features/pagos/components/EstadoTransicion";
import GestionPageState from "@/features/pagos/components/GestionPageState";
import GestionResumen from "@/features/pagos/components/GestionResumen";
import HistorialPagos from "@/features/pagos/components/HistorialPagos";
import { computeEstado } from "@/features/pagos/estado";
import { formatFechaCorta, formatMonto } from "@/features/pagos/format";
import { GESTION_QUERY_KEY, useGestionPagos } from "@/features/pagos/hooks/useGestionPagos";
import { pagosOrdenados, proximoPago } from "@/features/pagos/resumenMes";
import { editarGestionSchema, type EditarGestionValues } from "@/features/pagos/schema";

const LISTA = "/admin/gestion";
const subLabelClass = "text-[12.5px] font-medium text-subtle";

/** Detalle del edificio en Gestión de pagos: fecha del próximo pago (editable) e historial de 12 meses. */
const EditarGestion = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: item, isLoading } = useGestionPagos(id);

  const form = useForm<EditarGestionValues>({
    resolver: zodResolver(editarGestionSchema),
    defaultValues: { fechapago: "" },
  });
  const { isDirty } = form.formState;

  useEffect(() => {
    if (item) form.reset({ fechapago: (item.fechapago || "").split("T")[0] });
  }, [item, form]);

  // Misma escritura de siempre: solo la fecha de pago de la gestión.
  const actualizar = useMutation({
    mutationFn: async (data: EditarGestionValues) => {
      const { error } = await supabase
        .from("gestion")
        .update({ fechapago: data.fechapago, updated_at: new Date().toISOString() })
        .eq("id", id!);
      if (error) throw error;
    },
    onSuccess: (_data, values) => {
      toast({ title: "Edificio actualizado", description: "El edificio ha sido actualizado exitosamente." });
      form.reset(values);
      queryClient.invalidateQueries({ queryKey: GESTION_QUERY_KEY });
    },
    onError: (error) => {
      if (import.meta.env.DEV) console.error("Error updating gestion item:", error);
      toast({ title: "Error", description: "No se pudo actualizar el edificio. Inténtalo de nuevo.", variant: "destructive" });
    },
  });

  const isSubmitting = actualizar.isPending;
  const guard = useExitGuard(isDirty && !isSubmitting);
  const volver = () => navigate(LISTA);

  const guardarYSalir = form.handleSubmit(
    async (values) => {
      try {
        await actualizar.mutateAsync(values);
        guard.continuar();
      } catch {
        // El aviso de error ya se mostró.
      }
    },
    () => guard.cancelar() // con la fecha vacía se vuelve al formulario, que muestra el error
  );

  const vacio = (children: ReactNode) => (
    <PageShell title="Detalle del edificio" onBack={volver} backLabel="Volver a gestión de pagos" breadcrumb={["Gestión de pagos", "Detalle del edificio"]}>
      {children}
    </PageShell>
  );

  if (isLoading || !item) return vacio(<GestionPageState loading={isLoading} onBack={volver} />);

  const pagos = pagosOrdenados(item);
  const proximo = proximoPago(pagos);
  const estadoProximo = proximo ? computeEstado(proximo, item.metodo_cobro) : item.estadopago;
  const metodo = item.metodo_cobro === "Emisión de Factura" ? "Emisión de factura" : item.metodo_cobro || "Inmediato";
  const comunidad = item.communityname || "Sin nombre";

  return (
    <PageShell
      fit
      title={comunidad}
      onBack={() => guard.salir(volver)}
      backLabel="Volver a gestión de pagos"
      breadcrumb={["Gestión de pagos", "Detalle del edificio"]}
      status={<EstadoPagoBadge estado={estadoProximo} size="md" />}
    >
      <Form {...form}>
        <form id="editar-gestion-form" onSubmit={form.handleSubmit((data) => actualizar.mutate(data))} className="flex flex-col gap-4 lg:min-h-0 lg:flex-1">
          <GestionResumen
            items={[
              { label: "Comunidad", value: item.communityname || "N/A", hint: item.adminname || undefined },
              proximo
                ? { label: "Próximo pago", value: `Mes ${proximo.mes}`, hint: `Vence el ${formatFechaCorta(proximo.fecha_pago)}` }
                : { label: "Próximo pago", value: "Sin pagos generados" },
              { label: "Monto", value: formatMonto(item, proximo?.monto ?? item.monto_renting), hint: metodo },
              { label: "Dirección", value: item.buildingaddress || "N/A" },
            ]}
          />

          <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <SectionCard
              scroll
              icon={CalendarDays}
              title="Fecha de pago"
              description="Próxima fecha de pago del edificio"
              cardClassName="gap-3.5 px-5 py-[18px]"
              contentClassName="flex flex-col gap-3.5 pb-1"
            >
              <p className="text-pretty text-sm leading-[21px] text-subtle">Cambia la próxima fecha de pago registrada para {comunidad}.</p>
              <FormField
                control={form.control}
                name="fechapago"
                render={({ field }) => (
                  <FormItem className="max-w-[260px] space-y-1.5">
                    <FormLabel className={subLabelClass}>Fecha de pago</FormLabel>
                    <FormControl>
                      <Input type="date" disabled={isSubmitting} {...field} />
                    </FormControl>
                    <FormMessage className={fieldErrorClass} />
                  </FormItem>
                )}
              />
              <div className="mt-1 flex flex-col gap-2">
                <span className={subLabelClass}>Historial de pagos</span>
                <HistorialPagos item={item} mesActual={proximo?.mes} />
              </div>
            </SectionCard>

            <SectionCard scroll icon={Building2} title="Edificio" description="Datos de gestión" cardClassName="px-5 py-[18px]" contentClassName="flex flex-col">
              <dl>
                {[
                  ["Administrador", item.adminname],
                  ["Email", item.adminemail],
                  ["Dirección", item.buildingaddress],
                  ["Método de cobro", metodo],
                  ["Renting", formatMonto(item, item.monto_renting)],
                  ["Pagos realizados", pagos.length ? `${pagos.filter((p) => p.pagado).length} de ${pagos.length}` : "Sin pagos generados"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3.5 border-t border-line py-2 text-[13.5px] leading-[19px] first:border-t-0">
                    <dt className="shrink-0 text-muted-foreground">{label}</dt>
                    <dd className="text-right font-medium text-foreground [overflow-wrap:anywhere]">{value || "N/A"}</dd>
                  </div>
                ))}
              </dl>
              <EstadoTransicion label={proximo ? `Estado del mes ${proximo.mes}` : "Estado"} estado={estadoProximo} />
            </SectionCard>
          </div>

          <UnsavedBar show={isDirty} saving={isSubmitting} formId="editar-gestion-form" />
        </form>
      </Form>

      <ExitDialog
        open={guard.abierto}
        onClose={guard.cancelar}
        description={`Cambiaste la fecha de pago de ${comunidad} y todavía no se guardó.`}
        onSave={guardarYSalir}
        saving={isSubmitting}
        onDiscard={guard.continuar}
      />
    </PageShell>
  );
};

export default EditarGestion;
