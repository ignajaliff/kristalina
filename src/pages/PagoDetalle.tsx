import { useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { CircleDollarSign, FileText, Receipt, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import ExitDialog from "@/components/layout/ExitDialog";
import { useExitGuard } from "@/components/layout/useExitGuard";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import SectionCard from "@/components/layout/SectionCard";
import StatusPill from "@/components/layout/StatusPill";
import UnsavedBar from "@/components/layout/UnsavedBar";
import { PagoDatos, PagoInfoStrip, type PagoDato } from "@/features/edificios/components/PagoInfo";
import Segmented from "@/features/edificios/components/PagoSegmented";
import { estadoDePago, estadoPagoUi, fechaCorta, fechaHoraCorta, metodoCobroLabel } from "@/features/edificios/components/PagoUi";
import { useEdificio } from "@/features/edificios/hooks/useEdificio";
import { formatMontoPago, guardarEstadoPago, pagosOrdenados } from "@/features/edificios/pagos";

const SECCION = "Gestión de edificios";

/** Pago de un mes del edificio: detalle, estado Pagado / No pagado y factura. */
const PagoDetalle = () => {
  const { id, mes: mesParam } = useParams<{ id: string; mes: string }>();
  const mes = Number(mesParam);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: item, isLoading } = useEdificio(id);
  const [editPagado, setEditPagado] = useState<boolean | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const pago = item ? pagosOrdenados(item).find((p) => p.mes === mes) : undefined;
  const pagado = editPagado ?? pago?.pagado ?? false;
  const dirty = !!pago && pagado !== pago.pagado;
  const guard = useExitGuard(dirty);

  const volverUrl = `/admin/edificios/${id}?tab=pagos`;

  if (isLoading || !item || !pago) {
    const estado: ReactNode = isLoading ? (
      <PageState variant="loading" title="Cargando pago..." />
    ) : (
      <PageState
        icon={Receipt}
        title="No se encontró el pago"
        description="Puede que el mes no exista en el calendario de pagos de este edificio."
        action={<Button variant="outline" onClick={() => navigate(item ? volverUrl : "/admin/edificios")}>Volver</Button>}
      />
    );
    return (
      <PageShell title="Pago del mes" breadcrumb={[SECCION, "Pago del mes"]} onBack={() => navigate(item ? volverUrl : "/admin/edificios")}>
        {estado}
      </PageShell>
    );
  }

  const estado = estadoPagoUi(estadoDePago(pago, item.metodo_cobro));
  const monto = formatMontoPago(item, pago.monto);

  const franja: PagoDato[] = [
    { label: "Monto", value: monto },
    { label: "Vence el", value: fechaCorta(pago.fecha_pago) },
    { label: "Factura", value: pago.factura_url ? "Cargada" : "Sin factura" },
    { label: "Método de cobro", value: metodoCobroLabel(item.metodo_cobro) },
  ];

  const detalle: PagoDato[] = [
    { label: "Estado", value: pago.pagado ? "Pagado" : "Pendiente", valueClass: pago.pagado ? "text-success" : "text-warning" },
    { label: "Factura", value: pago.fecha_emision ? `Emitida el ${fechaCorta(pago.fecha_emision)}` : "No emitida" },
    { label: "Monto", value: monto },
    { label: "Fecha de vencimiento", value: fechaCorta(pago.fecha_pago) },
    { label: "Fecha de emisión de factura", value: fechaCorta(pago.fecha_emision) },
    { label: "Fecha de pago (real)", value: fechaCorta(pago.fecha_pago_real) },
    { label: "Fecha de confirmación", value: fechaHoraCorta(pago.fecha_confirmacion) },
    { label: "Registrado", value: fechaHoraCorta(pago.created_at) },
    { label: "Última modificación", value: fechaHoraCorta(pago.updated_at) },
  ];

  /** Guarda el estado elegido. Devuelve true si se guardó. */
  const guardarEstado = async () => {
    setIsSaving(true);
    try {
      await guardarEstadoPago(item, mes, pagado);
      toast.success(`Estado del mes ${mes} actualizado`);
      queryClient.invalidateQueries({ queryKey: ['edificio', item.id] });
      return true;
    } catch (err) {
      if (import.meta.env.DEV) console.error(err);
      toast.error("Error al actualizar el estado");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const guardarYVolver = async () => {
    if (await guardarEstado()) navigate(volverUrl);
  };

  return (
    <PageShell
      fit
      title={`Pago del mes ${mes}`}
      breadcrumb={[SECCION, item.communityname || "Edificio", `Pago del mes ${mes}`]}
      onBack={() => guard.salir(() => navigate(volverUrl))}
      backLabel="Volver al historial de pagos"
      status={<StatusPill tone={estado.tone} size="md" dot>{estado.label}</StatusPill>}
      mobileTitle={`Pago del mes ${mes}`}
    >
      <PagoInfoStrip items={franja} />

      <div className="grid grid-cols-1 gap-4 pb-16 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:pb-0">
        <SectionCard icon={Receipt} title="Detalle del pago" description="Información guardada de este mes" scroll>
          <PagoDatos items={detalle} />
        </SectionCard>

        <div className="flex min-h-0 min-w-0 flex-col gap-4">
          <SectionCard icon={CircleDollarSign} title="Estado del pago" description="Marca el mes como pagado o pendiente" cardClassName="shrink-0">
            <div className="flex flex-col gap-3">
              <Segmented<boolean>
                label="Estado del pago"
                value={pagado}
                onChange={setEditPagado}
                options={[
                  { value: true, label: "Pagado", activeClass: "text-success" },
                  { value: false, label: "No pagado", activeClass: "text-destructive" },
                ]}
              />
              <p className="text-pretty text-[13px] leading-[19px] text-muted-foreground">
                {!dirty
                  ? "Elige el nuevo estado; los cambios se guardan con la barra de abajo."
                  : pagado
                    ? "Al guardar, se marcará como pagado con la fecha de hoy."
                    : "Al guardar, se marcará como pendiente y se quitará la fecha de pago."}
              </p>
            </div>
          </SectionCard>

          <SectionCard
            icon={FileText}
            title="Factura"
            description={pago.factura_url ? "Documento cargado para este mes" : "Sin factura cargada"}
            cardClassName="lg:flex-1"
            contentClassName="flex flex-col gap-3"
          >
            {pago.factura_url ? (
              <a
                href={pago.factura_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 self-start text-[13.5px] font-medium text-primary underline-offset-4 hover:underline"
              >
                <FileText className="h-4 w-4" strokeWidth={1.75} /> Ver factura cargada
              </a>
            ) : (
              <p className="text-[13px] leading-[19px] text-muted-foreground">Todavía no hay una factura para este mes.</p>
            )}
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => guard.salir(() => navigate(`/admin/edificios/${id}/pagos/factura?mes=${mes}`))}
            >
              <Upload strokeWidth={1.75} />
              {pago.factura_url ? "Reemplazar factura" : "Cargar factura"}
            </Button>
          </SectionCard>
        </div>
      </div>

      <UnsavedBar show={dirty} onSave={guardarYVolver} saving={isSaving} />
      <ExitDialog
        open={guard.abierto}
        onClose={guard.cancelar}
        title={`¿Guardar el estado del mes ${mes}?`}
        description="Cambiaste el estado de este pago y todavía no se guardó."
        onSave={async () => {
          if (await guardarEstado()) guard.continuar();
          else guard.cancelar();
        }}
        saving={isSaving}
        onDiscard={guard.continuar}
      />
    </PageShell>
  );
};

export default PagoDetalle;
