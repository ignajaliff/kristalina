import { useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, Check, FileCheck2, FileText, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import ExitDialog from "@/components/layout/ExitDialog";
import { useExitGuard } from "@/components/layout/useExitGuard";
import FinalActionCard from "@/components/layout/FinalActionCard";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import EstadoPagoBadge from "@/features/pagos/components/EstadoPagoBadge";
import EstadoTransicion from "@/features/pagos/components/EstadoTransicion";
import FacturaUpload from "@/features/pagos/components/FacturaUpload";
import GestionPageState from "@/features/pagos/components/GestionPageState";
import GestionResumen from "@/features/pagos/components/GestionResumen";
import { formatFechaCorta, formatMonto } from "@/features/pagos/format";
import { useConfirmarPago, yaExisteFactura } from "@/features/pagos/hooks/useConfirmarPago";
import { pagoDelMes, useGestionPagos } from "@/features/pagos/hooks/useGestionPagos";

const LISTA = "/admin/gestion";
// Mismos estados en los que la lista muestra el botón "Confirmar pago".
const ESTADOS_CONFIRMABLES = ["En fecha/No pagado", "Factura Emitida"];

const metodoLabel = (metodo: string | null) => (metodo === "Emisión de Factura" ? "Emisión de factura" : metodo || "Inmediato");

/** Confirmación del pago de un mes: subir la factura (o ver la ya cargada) y confirmar. */
const ConfirmarPago = () => {
  const { id, mes: mesParam } = useParams<{ id: string; mes: string }>();
  const mes = Number(mesParam);
  const navigate = useNavigate();
  const { data: item, isLoading } = useGestionPagos(id);
  const confirmar = useConfirmarPago();
  const [facturaFile, setFacturaFile] = useState<File | null>(null);
  const isConfirming = confirmar.isPending;
  // Salir con una factura adjunta sin confirmar pide confirmación.
  const guard = useExitGuard(!!facturaFile && !isConfirming);

  const volver = () => navigate(LISTA);

  const vacio = (children: ReactNode) => (
    <PageShell title="Confirmar pago" onBack={volver} backLabel="Volver a gestión de pagos" breadcrumb={["Gestión de pagos", "Confirmar pago"]}>
      {children}
    </PageShell>
  );

  if (isLoading || !item) return vacio(<GestionPageState loading={isLoading} onBack={volver} />);

  const { pago, estadoDisplay } = pagoDelMes(item, mes);
  if (!pago) return vacio(<GestionPageState loading={false} message={`Este edificio no tiene un pago para el mes ${mesParam}.`} onBack={volver} />);

  const existeFactura = yaExisteFactura(estadoDisplay, pago);
  const confirmable = ESTADOS_CONFIRMABLES.includes(estadoDisplay);
  const puedeConfirmar = confirmable && !isConfirming && (existeFactura || !!facturaFile);
  const comunidad = item.communityname || "este edificio";
  const monto = formatMonto(item, pago.monto);

  const onConfirmar = async () => {
    if (!puedeConfirmar) return;
    try {
      await confirmar.mutateAsync({ item, mes, pago, estadoDisplay, facturaFile });
      navigate(LISTA, { state: { justPaid: item.id } });
    } catch {
      // El hook ya muestra el error.
    }
  };

  return (
    <PageShell
      fit
      title="Confirmar pago"
      onBack={() => guard.salir(volver)}
      backLabel="Volver a gestión de pagos"
      breadcrumb={["Gestión de pagos", comunidad, "Confirmar pago"]}
      status={<EstadoPagoBadge estado={estadoDisplay} size="md" />}
    >
      <GestionResumen
        items={[
          { label: "Comunidad", value: item.communityname || "N/A", hint: item.adminname || undefined },
          { label: "Pago", value: `Mes ${mes}`, hint: `Vence el ${formatFechaCorta(pago.fecha_pago)}` },
          { label: "Monto", value: monto, hint: metodoLabel(item.metodo_cobro) },
          { label: "Dirección", value: item.buildingaddress || "N/A" },
        ]}
      />

      {!confirmable && (
        <div role="alert" className="flex shrink-0 items-start gap-2.5 rounded-2xl bg-warning-soft px-4 py-3 text-sm leading-5 text-foreground shadow-[inset_0_0_0_1px_hsl(var(--state-pending)/0.35)]">
          <AlertTriangle className="mt-px h-[17px] w-[17px] shrink-0 text-warning" strokeWidth={1.75} />
          Este pago no se puede confirmar en su estado actual. Solo se confirman los pagos «En fecha / No pagado» o con «Factura emitida».
        </div>
      )}

      <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <SectionCard
          scroll
          icon={FileText}
          title="Factura"
          description={existeFactura ? "Ya está emitida y cargada" : "Obligatoria para confirmar el pago"}
          cardClassName="gap-3.5 px-5 py-[18px]"
          contentClassName="flex flex-col gap-3.5"
        >
          <p className="text-pretty text-sm leading-[21px] text-subtle">
            {existeFactura
              ? `¿Confirmas que ${comunidad} ya pagó el mes ${mes}?`
              : `Adjunta la factura del mes ${mes} de ${comunidad}. Quedará disponible en el historial de pagos.`}
          </p>
          {existeFactura ? (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-muted px-3.5 py-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card text-success shadow-[0_0_0_1px_hsl(var(--border))]">
                <FileCheck2 className="h-[17px] w-[17px]" strokeWidth={1.75} />
              </span>
              <div className="min-w-0 flex-1 basis-48">
                <p className="text-sm font-medium text-foreground">Factura del mes {mes} cargada</p>
                <p className="mt-px text-[12.5px] text-muted-foreground">No hace falta volver a adjuntarla. Solo confirma que el pago fue recibido.</p>
              </div>
              {pago.factura_url && (
                <Button asChild variant="outline" size="sm" className="rounded-[11px] text-[13px]">
                  <a href={pago.factura_url} target="_blank" rel="noopener noreferrer">
                    Ver factura
                  </a>
                </Button>
              )}
            </div>
          ) : (
            <FacturaUpload
              file={facturaFile}
              onChange={setFacturaFile}
              disabled={isConfirming}
              title={`Subir la factura del mes ${mes}`}
              hint="PDF, JPG, PNG o DOC · obligatoria para confirmar"
            />
          )}
        </SectionCard>

        <SectionCard scroll icon={Info} title="Al confirmar" description="Qué cambia en el sistema" cardClassName="px-5 py-[18px]" contentClassName="flex flex-col gap-3">
          {[`El mes ${mes} queda como pagado con fecha de hoy.`, "El edificio pasa al siguiente pago pendiente, o a «Mes pagado» si no quedan."].map((texto) => (
            <div key={texto} className="flex gap-2.5 text-sm leading-5">
              <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                <Check className="h-3 w-3" strokeWidth={2.5} />
              </span>
              <span className="text-pretty text-subtle">{texto}</span>
            </div>
          ))}
          <EstadoTransicion estado={estadoDisplay} estadoFinal={confirmable ? "Mes pagado" : undefined} />
        </SectionCard>
      </div>

      <FinalActionCard
        title={`Confirmar el pago del mes ${mes} de ${comunidad}`}
        checks={[
          { label: existeFactura ? "Factura cargada" : "Factura adjunta", ok: existeFactura || !!facturaFile },
          { label: `Monto ${monto}`, ok: true },
        ]}
        buttonLabel="Confirmar pago"
        loadingLabel="Confirmando…"
        loading={isConfirming}
        disabled={!puedeConfirmar}
        onClick={onConfirmar}
        variant="success"
        icon={<Check strokeWidth={2.25} />}
      />

      <ExitDialog
        open={guard.abierto}
        onClose={guard.cancelar}
        title="¿Salir sin terminar?"
        description="La factura que adjuntaste no se va a guardar."
        onDiscard={guard.continuar}
        discardLabel="Descartar y salir"
      />
    </PageShell>
  );
};

export default ConfirmarPago;
