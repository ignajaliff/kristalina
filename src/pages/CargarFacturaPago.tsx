import { useState, type ReactNode } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { FileText, FileUp, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ActionBar from "@/components/layout/ActionBar";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import { fieldLabelClass } from "@/components/layout/styles";
import { useEdificio } from "@/features/edificios/hooks/useEdificio";
import { formatFechaLarga, pagosOrdenados, subirFacturaPago } from "@/features/edificios/pagos";

/** Carga de la factura de un mes de renting (reemplaza al popup "Cargar factura"). */
const CargarFacturaPago = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: item, isLoading } = useEdificio(id);
  const [selectedMes, setSelectedMes] = useState(searchParams.get("mes") ?? "");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const volverUrl = `/admin/edificios/${id}?tab=pagos`;
  const shell = (children: ReactNode) => (
    <PageShell title={item?.communityname || "Edificio"} description="Cargar factura" className="space-y-4 md:p-6">
      {children}
    </PageShell>
  );

  if (isLoading) {
    return shell(
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Cargando edificio...
      </div>
    );
  }

  if (!item) {
    return shell(
      <div className="py-20 text-center">
        <p className="text-sm text-muted-foreground">Edificio no encontrado.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate("/admin/edificios")}>Volver</Button>
      </div>
    );
  }

  const pagos = pagosOrdenados(item);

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
      console.error(err);
      toast.error("Error al subir la factura");
    } finally {
      setIsUploading(false);
    }
  };

  return shell(
    <>
      <ActionBar
        onBack={() => navigate(volverUrl)}
        title="Cargar factura"
        subtitle={item.communityname}
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => navigate(volverUrl)} disabled={isUploading}>
              Cancelar
            </Button>
            <Button type="button" onClick={handleUploadFactura} disabled={!selectedFile || !selectedMes || isUploading} className="gap-2">
              {isUploading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isUploading ? "Subiendo..." : "Cargar factura"}
            </Button>
          </>
        }
      />

      <SectionCard icon={FileText} title="Factura del pago" description="Elige el mes y adjunta el archivo" cardClassName="max-w-2xl">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="factura-mes" className={fieldLabelClass}>Mes al que corresponde</Label>
            <Select value={selectedMes} onValueChange={setSelectedMes}>
              <SelectTrigger id="factura-mes" className="h-9">
                <SelectValue placeholder="Elige el mes de renting" />
              </SelectTrigger>
              <SelectContent>
                {pagos.map((p) => (
                  <SelectItem key={p.mes} value={p.mes.toString()}>
                    Mes {p.mes} — {formatFechaLarga(p.fecha_pago)} {p.pagado ? "(Pagado)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {pagos.length === 0 && (
              <p className="text-xs text-muted-foreground">No hay pagos configurados para este edificio.</p>
            )}
          </div>

          <div className="space-y-1.5">
            <p className={fieldLabelClass}>Archivo de factura</p>
            {selectedFile ? (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-primary/20 bg-accent px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card">
                    <FileText className="h-4 w-4 text-primary" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024).toFixed(0)} KB</p>
                  </div>
                </div>
                <Button type="button" variant="ghost" size="icon" onClick={() => setSelectedFile(null)} aria-label="Quitar archivo">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <label
                htmlFor="factura-archivo"
                className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed px-4 py-4 transition-colors hover:border-primary hover:bg-accent/50"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent">
                  <FileUp className="h-4 w-4 text-primary" strokeWidth={1.75} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-foreground">Subir la factura</span>
                  <span className="block text-xs text-muted-foreground">PDF, JPG o PNG</span>
                </span>
                <input
                  id="factura-archivo"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="sr-only"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </label>
            )}
          </div>
        </div>
      </SectionCard>
    </>
  );
};

export default CargarFacturaPago;
