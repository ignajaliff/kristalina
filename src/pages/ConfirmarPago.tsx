import { useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertCircle, CheckCircle, FileText, Info, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ActionBar from "@/components/layout/ActionBar";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import EstadoPagoBadge from "@/features/pagos/components/EstadoPagoBadge";
import FacturaUpload from "@/features/pagos/components/FacturaUpload";
import GestionPageState from "@/features/pagos/components/GestionPageState";
import GestionResumen from "@/features/pagos/components/GestionResumen";
import { formatMonto, formatPaymentDate } from "@/features/pagos/format";
import { useConfirmarPago, yaExisteFactura } from "@/features/pagos/hooks/useConfirmarPago";
import { pagoDelMes, useGestionPagos } from "@/features/pagos/hooks/useGestionPagos";

const LISTA = "/admin/gestion";
// Mismos estados en los que la lista habilita el botón "Confirmar".
const ESTADOS_CONFIRMABLES = ["En fecha/No pagado", "Factura Emitida"];

/** Confirmación del pago de un mes (reemplaza al popup de Gestión de pagos). */
const ConfirmarPago = () => {
  const { id, mes: mesParam } = useParams<{ id: string; mes: string }>();
  const mes = Number(mesParam);
  const navigate = useNavigate();
  const { data: item, isLoading } = useGestionPagos(id);
  const confirmar = useConfirmarPago();
  const [facturaFile, setFacturaFile] = useState<File | null>(null);

  const volver = () => navigate(LISTA);
  const shell = (children: ReactNode) => (
    <PageShell title="Gestión de pagos" description="Confirmar pago" className="space-y-4 md:p-6">{children}</PageShell>
  );

  if (isLoading || !item) return shell(<GestionPageState loading={isLoading} onBack={volver} />);

  const { pago, estadoDisplay } = pagoDelMes(item, mes);
  if (!pago) return shell(<GestionPageState loading={false} message={`Este edificio no tiene un pago para el mes ${mesParam}.`} onBack={volver} />);

  const existeFactura = yaExisteFactura(estadoDisplay, pago);
  const confirmable = ESTADOS_CONFIRMABLES.includes(estadoDisplay);
  const isConfirming = confirmar.isPending;
  const puedeConfirmar = confirmable && !isConfirming && (existeFactura || !!facturaFile);
  const comunidad = item.communityname || "este edificio";

  const onConfirmar = async () => {
    if (!puedeConfirmar) return;
    try {
      await confirmar.mutateAsync({ item, mes, pago, estadoDisplay, facturaFile });
      navigate(LISTA);
    } catch {
      // El hook ya muestra el error.
    }
  };

  return shell(
    <>
      <ActionBar
        onBack={volver}
        title="Confirmar pago"
        subtitle={`${comunidad} · Mes ${mes}`}
        actions={
          <>
            <Button type="button" variant="outline" onClick={volver} disabled={isConfirming}>
              Cancelar
            </Button>
            <Button type="button" variant="success" onClick={onConfirmar} disabled={!puedeConfirmar} className="gap-2">
              {isConfirming ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
              {isConfirming ? "Confirmando..." : "Confirmar pago"}
            </Button>
          </>
        }
      />

      <GestionResumen
        items={[
          { label: "Comunidad", value: item.communityname || "N/A", hint: item.adminname || undefined },
          { label: "Pago", value: `Mes ${mes}`, hint: `Vence el ${formatPaymentDate(pago.fecha_pago)}` },
          { label: "Monto", value: formatMonto(item, pago.monto), hint: item.metodo_cobro || "Inmediato" },
          { label: "Estado", value: estadoDisplay },
        ]}
      />

      {!confirmable && (
        <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <p className="text-foreground">
            Este pago no se puede confirmar en su estado actual. Solo se confirman los pagos «En fecha/No pagado» o con «Factura Emitida».
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <SectionCard icon={FileText} title="Factura" description={existeFactura ? "Ya está emitida y cargada" : "Obligatoria para confirmar el pago"}>
          {existeFactura ? (
            <div className="space-y-3">
              <p className="text-sm text-foreground">
                La factura del mes {mes} de <span className="font-medium">{comunidad}</span> ya fue emitida y cargada.
                ¿Confirmás que el cliente ya pagó este mes?
              </p>
              {pago.factura_url && (
                <Button asChild variant="outline" size="sm" className="gap-2">
                  <a href={pago.factura_url} target="_blank" rel="noopener noreferrer">
                    <FileText className="h-4 w-4" /> Ver factura cargada
                  </a>
                </Button>
              )}
              <p className="text-xs text-muted-foreground">
                No hace falta volver a adjuntar la factura. Solo confirmá que el pago fue recibido.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-foreground">
                Adjunta la factura del mes {mes} de <span className="font-medium">{comunidad}</span>. Quedará disponible en el Historial de Pagos.
              </p>
              <FacturaUpload file={facturaFile} onChange={setFacturaFile} disabled={isConfirming} hint="PDF, JPG, PNG o DOC · obligatoria para confirmar el pago" />
            </div>
          )}
        </SectionCard>

        <SectionCard icon={Info} title="Al confirmar" description="Qué cambia en el sistema">
          <ul className="space-y-2.5 text-sm text-foreground">
            <li className="flex gap-2">
              <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              El mes {mes} queda como pagado con fecha de hoy.
            </li>
            <li className="flex gap-2">
              <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              El edificio pasa al siguiente pago pendiente, o a «Mes pagado» si no quedan.
            </li>
          </ul>
          <div className="mt-4 flex items-center justify-between border-t pt-3">
            <span className="text-xs font-medium text-muted-foreground">Estado actual</span>
            <EstadoPagoBadge estado={estadoDisplay} />
          </div>
        </SectionCard>
      </div>
    </>
  );
};

export default ConfirmarPago;
