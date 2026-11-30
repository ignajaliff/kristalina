import { useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, Eye, FileText, Info, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import ExitDialog from "@/components/layout/ExitDialog";
import { useExitGuard } from "@/components/layout/useExitGuard";
import FinalActionCard from "@/components/layout/FinalActionCard";
import PageShell from "@/components/layout/PageShell";
import PreviewDialog from "@/components/layout/PreviewDialog";
import SectionCard from "@/components/layout/SectionCard";
import EstadoPagoBadge from "@/features/pagos/components/EstadoPagoBadge";
import EstadoTransicion from "@/features/pagos/components/EstadoTransicion";
import FacturaUpload from "@/features/pagos/components/FacturaUpload";
import GestionPageState from "@/features/pagos/components/GestionPageState";
import GestionResumen from "@/features/pagos/components/GestionResumen";
import { estadoUi } from "@/features/pagos/estadoUi";
import { prepararFacturaEmail } from "@/features/pagos/facturaEmail";
import { formatFechaCorta, formatMonto } from "@/features/pagos/format";
import { useEmitirFactura } from "@/features/pagos/hooks/useEmitirFactura";
import { pagoDelMes, useGestionPagos } from "@/features/pagos/hooks/useGestionPagos";

const LISTA = "/admin/gestion";
// Mismo estado en el que la lista muestra el botón "Emitir factura".
const ESTADO_EMITIBLE = "Factura no Emitida";

/** Emisión de la factura de un mes: subir el archivo y enviarlo por email a los contactos de administración. */
const EmitirFactura = () => {
  const { id, mes: mesParam } = useParams<{ id: string; mes: string }>();
  const mes = Number(mesParam);
  const navigate = useNavigate();
  const { data: item, isLoading } = useGestionPagos(id);
  const emitir = useEmitirFactura();
  const [file, setFile] = useState<File | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const isEmitting = emitir.isPending;
  // Salir con una factura adjunta sin emitir pide confirmación.
  const guard = useExitGuard(!!file && !isEmitting);

  const volver = () => navigate(LISTA);

  const vacio = (children: ReactNode) => (
    <PageShell title="Emitir factura" onBack={volver} backLabel="Volver a gestión de pagos" breadcrumb={["Gestión de pagos", "Emitir factura"]}>
      {children}
    </PageShell>
  );

  if (isLoading || !item) return vacio(<GestionPageState loading={isLoading} onBack={volver} />);

  const { pago, estadoDisplay } = pagoDelMes(item, mes);
  if (!pago) return vacio(<GestionPageState loading={false} message={`Este edificio no tiene un pago para el mes ${mesParam}.`} onBack={volver} />);

  const emitible = estadoDisplay === ESTADO_EMITIBLE;
  const puedeEmitir = emitible && !!file && !isEmitting;
  const comunidad = item.communityname || "este edificio";

  // Exactamente lo que usa el envío: contactos de administración o, si no hay, el email del administrador.
  const email = prepararFacturaEmail(item);
  const destinatarios = email?.destinatarios ?? [];

  const onEmitir = async () => {
    if (!puedeEmitir || !file) return; // la factura es obligatoria para emitir
    try {
      await emitir.mutateAsync({ item, mes, file });
      navigate(LISTA);
    } catch {
      // El hook ya muestra el error.
    }
  };

  return (
    <PageShell
      fit
      title="Emitir factura"
      onBack={() => guard.salir(volver)}
      backLabel="Volver a gestión de pagos"
      breadcrumb={["Gestión de pagos", comunidad, "Emitir factura"]}
      status={<EstadoPagoBadge estado={estadoDisplay} size="md" />}
    >
      <GestionResumen
        items={[
          { label: "Comunidad", value: item.communityname || "N/A", hint: item.adminname || undefined },
          { label: "Pago", value: `Mes ${mes}`, hint: `Vence el ${formatFechaCorta(pago.fecha_pago)}` },
          { label: "Monto", value: formatMonto(item, pago.monto), hint: item.metodo_cobro === "Emisión de Factura" ? "Emisión de factura" : item.metodo_cobro || "Inmediato" },
          { label: "Dirección", value: item.buildingaddress || "N/A" },
        ]}
      />

      {!emitible && (
        <div role="alert" className="flex shrink-0 items-start gap-2.5 rounded-2xl bg-warning-soft px-4 py-3 text-sm leading-5 text-foreground shadow-[inset_0_0_0_1px_hsl(var(--state-pending)/0.35)]">
          <AlertTriangle className="mt-px h-[17px] w-[17px] shrink-0 text-warning" strokeWidth={1.75} />
          Solo se emite la factura de los pagos en estado «Factura no emitida». Este pago está en «{estadoUi(estadoDisplay).label}».
        </div>
      )}

      <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <SectionCard scroll icon={FileText} title="Factura" description="Obligatoria para emitir" cardClassName="gap-3.5 px-5 py-[18px]" contentClassName="flex flex-col gap-3.5">
          <p className="text-pretty text-sm leading-[21px] text-subtle">
            Adjunta la factura del mes {mes} de {comunidad} para marcarla como emitida. Sin ella, no pasa al estado «Factura emitida».
          </p>
          <FacturaUpload file={file} onChange={setFile} disabled={isEmitting} title={`Subir la factura del mes ${mes}`} />
        </SectionCard>

        <SectionCard
          scroll
          icon={Mail}
          title="Email al cliente"
          description="Se envía al emitir"
          cardClassName="px-5 py-[18px]"
          contentClassName="flex flex-col gap-3"
          actions={
            email && (
              <Button type="button" variant="outline" size="sm" onClick={() => setPreviewOpen(true)} className="shrink-0 gap-1.5 rounded-[11px] text-[13px]">
                <Eye strokeWidth={1.75} />
                Ver email
              </Button>
            )
          }
        >
          <div className="flex gap-2.5 text-sm leading-5">
            <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
              <Info className="h-3 w-3" strokeWidth={2.5} />
            </span>
            <span className="text-pretty text-subtle">Se envía un email con la factura adjunta.</span>
          </div>
          <div className="mt-0.5 flex flex-col">
            <span className="pb-1.5 text-[12.5px] font-medium text-muted-foreground">Destinatarios</span>
            {destinatarios.length > 0 ? (
              <ul>
                {destinatarios.map((destinatario) => (
                  <li key={destinatario} className="flex min-w-0 items-center gap-2 border-t border-line py-2 text-sm font-medium text-foreground">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-faint" strokeWidth={1.75} />
                    <span className="truncate">{destinatario}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-t border-line py-2 text-sm text-destructive">No hay emails de contacto configurados para este edificio.</p>
            )}
          </div>
          <EstadoTransicion estado={estadoDisplay} estadoFinal={emitible ? "Factura Emitida" : undefined} />
        </SectionCard>
      </div>

      <FinalActionCard
        title={`Emitir la factura del mes ${mes} y enviarla por email`}
        checks={[
          { label: "Factura adjunta", ok: !!file },
          { label: `${destinatarios.length} ${destinatarios.length === 1 ? "destinatario" : "destinatarios"}`, ok: destinatarios.length > 0 },
        ]}
        buttonLabel="Emitir factura"
        loadingLabel="Emitiendo…"
        loading={isEmitting}
        disabled={!puedeEmitir}
        onClick={onEmitir}
        variant="warning"
        icon={<FileText strokeWidth={2} />}
      />

      {email && (
        <PreviewDialog
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          recipient={`Para: ${email.destinatarios.join(", ")}`}
          subject={email.subject}
          html={email.bodyHtml}
          footnote="La factura va adjunta al mensaje."
        />
      )}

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

export default EmitirFactura;
