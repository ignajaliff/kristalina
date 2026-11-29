import { useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertCircle, FileText, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import ActionBar from "@/components/layout/ActionBar";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import { fieldLabelClass } from "@/components/layout/styles";
import FacturaUpload from "@/features/pagos/components/FacturaUpload";
import GestionPageState from "@/features/pagos/components/GestionPageState";
import GestionResumen from "@/features/pagos/components/GestionResumen";
import { parseContactos } from "@/features/pagos/facturaEmail";
import { formatMonto, formatPaymentDate } from "@/features/pagos/format";
import { useEmitirFactura } from "@/features/pagos/hooks/useEmitirFactura";
import { pagoDelMes, useGestionPagos } from "@/features/pagos/hooks/useGestionPagos";

const LISTA = "/admin/gestion";
// Mismo estado en el que la lista muestra el botón "Emitir".
const ESTADO_EMITIBLE = "Factura no Emitida";

/** Emisión de la factura de un mes (reemplaza al popup de Gestión de pagos). */
const EmitirFactura = () => {
  const { id, mes: mesParam } = useParams<{ id: string; mes: string }>();
  const mes = Number(mesParam);
  const navigate = useNavigate();
  const { data: item, isLoading } = useGestionPagos(id);
  const emitir = useEmitirFactura();
  const [file, setFile] = useState<File | null>(null);

  const volver = () => navigate(LISTA);
  const shell = (children: ReactNode) => (
    <PageShell title="Gestión de pagos" description="Emitir factura" className="space-y-4 md:p-6">{children}</PageShell>
  );

  if (isLoading || !item) return shell(<GestionPageState loading={isLoading} onBack={volver} />);

  const { pago, estadoDisplay } = pagoDelMes(item, mes);
  if (!pago) return shell(<GestionPageState loading={false} message={`Este edificio no tiene un pago para el mes ${mesParam}.`} onBack={volver} />);

  const emitible = estadoDisplay === ESTADO_EMITIBLE;
  const isEmitting = emitir.isPending;
  const puedeEmitir = emitible && !!file && !isEmitting;
  const comunidad = item.communityname || "este edificio";

  // Mismos destinatarios que usa el envío: contactos de administración o, si no hay, el email del administrador.
  const contactos = parseContactos(item.contacto_administracion).map((c) => c.email.trim());
  const destinatarios = contactos.length > 0 ? contactos : [(item.adminemail || "").trim()].filter(Boolean);

  const onEmitir = async () => {
    if (!puedeEmitir || !file) return; // la factura es obligatoria para emitir
    try {
      await emitir.mutateAsync({ item, mes, file });
      navigate(LISTA);
    } catch {
      // El hook ya muestra el error.
    }
  };

  return shell(
    <>
      <ActionBar
        onBack={volver}
        title="Emitir factura"
        subtitle={`${comunidad} · Mes ${mes}`}
        actions={
          <>
            <Button type="button" variant="outline" onClick={volver} disabled={isEmitting}>
              Cancelar
            </Button>
            <Button type="button" onClick={onEmitir} disabled={!puedeEmitir} className="gap-2 bg-warning text-warning-foreground hover:bg-warning/90">
              {isEmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
              {isEmitting ? "Emitiendo..." : "Emitir factura"}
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

      {!emitible && (
        <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <p className="text-foreground">
            Solo se emite la factura de los pagos en estado «Factura no Emitida». Este pago está en «{estadoDisplay}».
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <SectionCard icon={FileText} title="Factura" description="Obligatoria para emitir">
          <div className="space-y-3">
            <p className="text-sm text-foreground">
              Adjunta la factura del mes {mes} de <span className="font-medium">{comunidad}</span> para marcarla como emitida.
            </p>
            <FacturaUpload file={file} onChange={setFile} disabled={isEmitting} />
            <p className="text-xs text-muted-foreground">
              La factura es obligatoria para emitir. Sin ella, no pasa al estado «Factura Emitida».
            </p>
          </div>
        </SectionCard>

        <SectionCard icon={Mail} title="Email al cliente" description="Se envía al emitir">
          <p className="text-sm text-foreground">Al emitir, se envía un email con la factura adjunta.</p>
          <p className={`${fieldLabelClass} mt-4`}>Destinatarios</p>
          {destinatarios.length > 0 ? (
            <ul className="mt-1.5 space-y-1">
              {destinatarios.map((email) => (
                <li key={email} className="truncate text-sm font-medium text-foreground">{email}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-1.5 text-sm text-destructive">No hay emails de contacto configurados para este edificio.</p>
          )}
        </SectionCard>
      </div>
    </>
  );
};

export default EmitirFactura;
