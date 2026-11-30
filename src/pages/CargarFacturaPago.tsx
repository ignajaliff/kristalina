import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Building2, CircleDollarSign, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ExitDialog from "@/components/layout/ExitDialog";
import { useExitGuard } from "@/components/layout/useExitGuard";
import FinalActionCard from "@/components/layout/FinalActionCard";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import SectionCard from "@/components/layout/SectionCard";
import StatusPill from "@/components/layout/StatusPill";
import FacturaDropzone from "@/features/edificios/components/FacturaDropzone";
import { PagoDatos } from "@/features/edificios/components/PagoInfo";
import { estadoDePago, estadoPagoUi, fechaCorta } from "@/features/edificios/components/PagoUi";
import { useEdificio } from "@/features/edificios/hooks/useEdificio";
import { formatMontoPago, pagosOrdenados, subirFacturaPago } from "@/features/edificios/pagos";

const SECCION = "Gestión de edificios";

/** Carga de la factura de un mes de renting: mes, archivo y confirmación al pie. */
const CargarFacturaPago = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: item, isLoading } = useEdificio(id);
  const [selectedMes, setSelectedMes] = useState(searchParams.get("mes") ?? "");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const guard = useExitGuard(!!selectedFile && !isUploading);
  const volverUrl = `/admin/edificios/${id}?tab=pagos`;

  if (isLoading || !item) {
    return (
      <PageShell title="Cargar factura" breadcrumb={[SECCION, "Cargar factura"]} onBack={() => navigate("/admin/edificios")}>
        {isLoading ? (
          <PageState variant="loading" title="Cargando edificio..." />
        ) : (
          <PageState icon={Building2} title="Edificio no encontrado" action={<Button variant="outline" onClick={() => navigate("/admin/edificios")}>Volver</Button>} />
        )}
      </PageShell>
    );
  }

  const pagos = pagosOrdenados(item);
  const pago = selectedMes ? pagos.find((p) => p.mes === Number(selectedMes)) : undefined;
  const estado = pago ? estadoPagoUi(estadoDePago(pago, item.metodo_cobro)) : null;

  const handleUploadFactura = async () => {
    if (!selectedFile || !selectedMes) return;
    setIsUploading(true);
    try {
      const mesNum = parseInt(selectedMes);
      await subirFacturaPago(item.id, mesNum, selectedFile);
      toast.success(`Factura del mes ${mesNum} cargada correctamente`);
      queryClient.invalidateQueries({ queryKey: ['edificio', item.id] });
      navigate(volverUrl);
    } catch (err) {
      if (import.meta.env.DEV) console.error(err);
      toast.error("Error al subir la factura");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <PageShell
      fit
      title="Cargar factura"
      breadcrumb={[SECCION, item.communityname || "Edificio", "Cargar factura"]}
      onBack={() => guard.salir(() => navigate(volverUrl))}
      backLabel="Volver al historial de pagos"
      status={
        pago && estado ? (
          <StatusPill tone={estado.tone} size="md" dot>{`Mes ${pago.mes} · ${estado.label}`}</StatusPill>
        ) : (
          <StatusPill tone="neutral" size="md" dot>Sin mes elegido</StatusPill>
        )
      }
      mobileTitle="Cargar factura"
    >
      <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
        <SectionCard icon={FileText} title="Factura del pago" description="Elige el mes y adjunta el archivo" scroll contentClassName="flex flex-col gap-3.5">
          <div className="flex flex-col gap-[5px]">
            <label htmlFor="factura-mes" className="text-[12.5px] font-medium text-subtle">
              Mes al que corresponde<span className="text-destructive"> *</span>
            </label>
            <Select value={selectedMes} onValueChange={setSelectedMes} disabled={isUploading}>
              <SelectTrigger id="factura-mes">
                <SelectValue placeholder="Elige el mes de renting" />
              </SelectTrigger>
              <SelectContent>
                {pagos.map((p) => (
                  <SelectItem key={p.mes} value={p.mes.toString()}>
                    Mes {p.mes} — {fechaCorta(p.fecha_pago)}{p.pagado ? " (Pagado)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {pagos.length === 0 && <p className="text-xs text-muted-foreground">No hay pagos configurados para este edificio.</p>}
          </div>

          <div className="flex flex-col gap-[5px]">
            <p className="text-[12.5px] font-medium text-subtle">
              Archivo de factura<span className="text-destructive"> *</span>
            </p>
            <FacturaDropzone
              file={selectedFile}
              onChange={setSelectedFile}
              title={pago ? `Subir la factura del mes ${pago.mes}` : "Subir la factura"}
              disabled={isUploading}
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={CircleDollarSign}
          title="Pago seleccionado"
          description={pago ? `Mes ${pago.mes}` : "Elige un mes para ver el detalle"}
          scroll
        >
          {pago && estado ? (
            <PagoDatos
              items={[
                { label: "Vencimiento", value: fechaCorta(pago.fecha_pago) },
                { label: "Monto", value: formatMontoPago(item, pago.monto) },
                { label: "Estado", value: estado.label, valueClass: estado.text },
                {
                  label: "Factura actual",
                  value: pago.factura_url ? (
                    <a href={pago.factura_url} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">
                      Ver factura cargada
                    </a>
                  ) : (
                    "Sin factura"
                  ),
                },
              ]}
            />
          ) : (
            <p className="text-pretty text-[13px] leading-[19px] text-muted-foreground">
              Al elegir el mes vas a ver su vencimiento, monto y si ya tiene factura.
            </p>
          )}
        </SectionCard>
      </div>

      <FinalActionCard
        title={pago?.factura_url ? `Reemplazar la factura del mes ${pago.mes}` : "Cargar la factura al historial de pagos"}
        checks={[
          { label: "Mes elegido", ok: !!selectedMes },
          { label: "Archivo adjunto", ok: !!selectedFile },
        ]}
        buttonLabel="Cargar factura"
        loadingLabel="Subiendo…"
        loading={isUploading}
        disabled={!selectedFile || !selectedMes}
        onClick={handleUploadFactura}
      />

      <ExitDialog
        open={guard.abierto}
        onClose={guard.cancelar}
        title="¿Salir sin cargar la factura?"
        description="El archivo que adjuntaste no se va a guardar."
        onDiscard={guard.continuar}
        discardLabel="Descartar y salir"
      />
    </PageShell>
  );
};

export default CargarFacturaPago;
