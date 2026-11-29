import { useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { CircleDollarSign, FileText, Loader2, Receipt, Upload } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ActionBar from "@/components/layout/ActionBar";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import { fieldLabelClass } from "@/components/layout/styles";
import { useEdificio } from "@/features/edificios/hooks/useEdificio";
import { formatFechaLarga, formatMontoPago, guardarEstadoPago, pagosOrdenados } from "@/features/edificios/pagos";
import { cn } from "@/lib/utils";

const fmtFecha = (v?: string | null) => (v ? formatFechaLarga(String(v).slice(0, 10)) : "—");
const fmtFechaHora = (v?: string | null) => {
  if (!v) return "—";
  const d = new Date(v);
  return isNaN(d.getTime())
    ? String(v)
    : d.toLocaleString("es-CL", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

/** Detalle de un pago del edificio, con edición de su estado (reemplaza a los popups). */
const PagoDetalle = () => {
  const { id, mes: mesParam } = useParams<{ id: string; mes: string }>();
  const mes = Number(mesParam);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: item, isLoading } = useEdificio(id);
  const [editPagado, setEditPagado] = useState<boolean | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const volverUrl = `/admin/edificios/${id}?tab=pagos`;
  const shell = (children: ReactNode) => (
    <PageShell title={item?.communityname || "Edificio"} description="Detalle del pago" className="space-y-4 md:p-6">
      {children}
    </PageShell>
  );

  if (isLoading) {
    return shell(
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Cargando pago...
      </div>
    );
  }

  const pago = item ? pagosOrdenados(item).find((p) => p.mes === mes) : undefined;
  if (!item || !pago) {
    return shell(
      <div className="py-20 text-center">
        <p className="text-sm text-muted-foreground">No se encontró el pago.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate(item ? volverUrl : "/admin/edificios")}>Volver</Button>
      </div>
    );
  }

  const pagado = editPagado ?? pago.pagado;
  const facturaEmitida = !!pago.fecha_emision;
  const rows: { label: string; value: string }[] = [
    { label: "Estado", value: pago.pagado ? "Pagado" : "Pendiente" },
    { label: "Factura", value: facturaEmitida ? `Emitida el ${fmtFecha(pago.fecha_emision)}` : "No emitida" },
    { label: "Monto", value: formatMontoPago(item, pago.monto) },
    { label: "Fecha de vencimiento", value: fmtFecha(pago.fecha_pago) },
    { label: "Fecha de emisión de factura", value: fmtFecha(pago.fecha_emision) },
    { label: "Fecha de pago (real)", value: fmtFecha(pago.fecha_pago_real) },
    { label: "Fecha de confirmación", value: fmtFechaHora(pago.fecha_confirmacion) },
    { label: "Registrado", value: fmtFechaHora(pago.created_at) },
    { label: "Última modificación", value: fmtFechaHora(pago.updated_at) },
  ];

  const handleSaveEstado = async () => {
    setIsSaving(true);
    try {
      await guardarEstadoPago(item, mes, pagado);
      toast.success(`Estado del mes ${mes} actualizado`);
      queryClient.invalidateQueries({ queryKey: ['edificio', item.id] });
      navigate(volverUrl);
    } catch (err) {
      console.error(err);
      toast.error("Error al actualizar el estado");
    } finally {
      setIsSaving(false);
    }
  };

  return shell(
    <>
      <ActionBar
        onBack={() => navigate(volverUrl)}
        title={`Pago del mes ${mes}`}
        subtitle={
          <span className="flex items-center gap-2">
            <Badge
              className={cn(
                "font-medium",
                pago.pagado
                  ? "border-success/20 bg-success/10 text-success hover:bg-success/10"
                  : "border-warning/30 bg-warning/10 text-warning hover:bg-warning/10"
              )}
            >
              {pago.pagado ? "Pagado" : "Pendiente"}
            </Badge>
            <span className="text-xs">Vence el {fmtFecha(pago.fecha_pago)}</span>
          </span>
        }
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => navigate(volverUrl)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button type="button" onClick={handleSaveEstado} disabled={isSaving} className="gap-2">
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSaving ? "Guardando..." : "Guardar estado"}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <SectionCard icon={Receipt} title="Detalle del pago" description="Información guardada de este mes" contentClassName="p-0">
          <dl className="divide-y">
            {rows.map((r) => (
              <div key={r.label} className="flex items-start justify-between gap-4 px-5 py-2.5">
                <dt className={cn(fieldLabelClass, "shrink-0 pt-0.5")}>{r.label}</dt>
                <dd className="text-right text-sm font-medium text-foreground">{r.value}</dd>
              </div>
            ))}
          </dl>
        </SectionCard>

        <div className="space-y-4">
          <SectionCard icon={CircleDollarSign} title="Estado del pago" description="Marca el mes como pagado o pendiente">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="estado-pago" className={fieldLabelClass}>Estado del pago</Label>
                <Select value={pagado ? "pagado" : "no_pagado"} onValueChange={(v) => setEditPagado(v === "pagado")}>
                  <SelectTrigger id="estado-pago" className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pagado">Pagado</SelectItem>
                    <SelectItem value="no_pagado">No pagado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <p className="text-xs text-muted-foreground">
                {pagado
                  ? "Se marcará como pagado con la fecha de hoy."
                  : "Se marcará como pendiente y se quitará la fecha de pago."}
              </p>
            </div>
          </SectionCard>

          <SectionCard icon={FileText} title="Factura" description="Documento cargado para este mes">
            <div className="space-y-3">
              {pago.factura_url ? (
                <a
                  href={pago.factura_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  <FileText className="h-4 w-4" /> Ver factura cargada
                </a>
              ) : (
                <p className="text-sm text-muted-foreground">Sin factura cargada</p>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full gap-2"
                onClick={() => navigate(`/admin/edificios/${id}/pagos/factura?mes=${mes}`)}
              >
                <Upload className="h-4 w-4" />
                {pago.factura_url ? "Reemplazar factura" : "Cargar factura"}
              </Button>
            </div>
          </SectionCard>
        </div>
      </div>
    </>
  );
};

export default PagoDetalle;
