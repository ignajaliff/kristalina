import { ChevronRight, DollarSign, FileText, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import SectionCard from "@/components/layout/SectionCard";
import StatusPill from "@/components/layout/StatusPill";
import { cn } from "@/lib/utils";
import { estadoDePago, estadoInfo } from "../estadoActual";
import { fechaCorta, formatMonto, monedaDe } from "../formato";
import type { Edificio } from "../hooks/useEdificio";
import { pagosOrdenados } from "../pagos";
import EdificioKpi from "./EdificioKpi";

// Mes · Vencimiento · Monto · Estado · Factura · flecha (en celular: Mes · Vencimiento y monto · Estado · flecha)
const COLS = "grid grid-cols-[52px_minmax(0,1fr)_minmax(0,1.2fr)_18px] items-center gap-3 md:grid-cols-[70px_minmax(0,1fr)_minmax(0,.8fr)_minmax(0,1.3fr)_minmax(0,1fr)_24px]";

interface EdificioPagosTabProps {
  item: Edificio;
  /** Estado actual del edificio (el del próximo pago pendiente). */
  estadoActual: string;
  /** Navega a otra página (pasa por el aviso de cambios sin guardar). */
  onNavigate: (to: string) => void;
}

/** Pestaña Historial de pagos: resumen de 5 indicadores y la tabla de todos los meses. */
const EdificioPagosTab = ({ item, estadoActual, onNavigate }: EdificioPagosTabProps) => {
  const pagos = pagosOrdenados(item);
  const moneda = monedaDe(item);
  const metodoCobro = item.metodo_cobro || "Inmediato";
  const pagados = pagos.filter((p) => p.pagado).length;
  const proximoPago = pagos.find((p) => !p.pagado);
  const actual = estadoInfo(estadoActual);

  return (
    <>
      <SectionCard icon={DollarSign} title="Resumen" description="Renting y avance de pagos" cardClassName="shrink-0">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-5">
          <EdificioKpi label="Renting mensual" value={formatMonto(moneda, item.monto_renting)} />
          <EdificioKpi label="Estado actual" value={actual.label} tone={actual.tone === "primary" ? "neutral" : actual.tone} valueClass={actual.textClass} />
          <EdificioKpi label="Meses pagados" value={`${pagados} / ${pagos.length}`} tone="success" valueClass="text-success" />
          <EdificioKpi label="Próximo pago" value={proximoPago ? fechaCorta(proximoPago.fecha_pago) : "—"} />
          <EdificioKpi label="Método de cobro" value={metodoCobro === "Inmediato" ? "Inmediato" : "Emisión de factura"} />
        </div>
      </SectionCard>

      <SectionCard
        icon={FileText}
        title="Historial de pagos"
        description={pagos.length > 0 ? `${pagos.length} ${pagos.length === 1 ? "mes" : "meses"} · toca un mes para ver el detalle` : "Sin pagos configurados"}
        actions={
          <Button type="button" variant="outline" size="sm" onClick={() => onNavigate(`/admin/edificios/${item.id}/pagos/factura`)} className="h-[38px] shrink-0 gap-[7px]">
            <Upload strokeWidth={1.75} /> Cargar factura
          </Button>
        }
        scroll
        cardClassName="lg:flex-1"
      >
        {pagos.length === 0 ? (
          <p className="rounded-2xl bg-muted px-4 py-8 text-center text-[13.5px] text-muted-foreground">No hay pagos configurados para este edificio.</p>
        ) : (
          <div role="table" aria-label="Historial de pagos" className="rounded-[14px] shadow-[inset_0_0_0_1px_hsl(var(--line))]">
            <div role="row" className={cn(COLS, "sticky top-0 z-[2] h-[38px] rounded-t-[14px] bg-muted px-3.5 text-[12.5px] font-medium text-muted-foreground")}>
              <span role="columnheader">Mes</span>
              <span role="columnheader">Vencimiento</span>
              <span role="columnheader" className="hidden md:block">Monto</span>
              <span role="columnheader">Estado</span>
              <span role="columnheader" className="hidden md:block">Factura</span>
              <span />
            </div>
            {pagos.map((p) => {
              const estado = estadoDePago(p, metodoCobro);
              const info = estadoInfo(estado);
              const pagado = estado === "Mes pagado";
              const vencido = estado === "En fecha/No pagado";
              return (
                <div
                  key={p.mes}
                  role="row"
                  className={cn(
                    COLS,
                    "relative border-t px-3.5 py-[9px] transition-colors duration-200 last:rounded-b-[14px]",
                    pagado && "border-success-soft bg-success-soft/40 hover:bg-success-soft",
                    vencido && "border-destructive-soft bg-destructive-soft/60 hover:bg-destructive-soft",
                    !pagado && !vencido && "border-rail hover:bg-muted"
                  )}
                >
                  <span role="cell" className="text-[13.5px] font-medium">
                    {/* El botón cubre toda la fila; el enlace de la factura queda por encima. */}
                    <button
                      type="button"
                      onClick={() => onNavigate(`/admin/edificios/${item.id}/pagos/${p.mes}`)}
                      aria-label={`Ver el pago del mes ${p.mes}`}
                      className="whitespace-nowrap text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-ring"
                    >
                      Mes {p.mes}
                    </button>
                  </span>
                  <span role="cell" className={cn("min-w-0 text-[13.5px]", vencido ? "font-medium text-destructive" : "text-foreground")}>
                    <span className="block truncate">{fechaCorta(p.fecha_pago)}</span>
                    <span className="block truncate text-xs font-normal tabular-nums text-muted-foreground md:hidden">{formatMonto(moneda, p.monto)}</span>
                  </span>
                  <span role="cell" className="hidden truncate text-[13.5px] tabular-nums md:block">{formatMonto(moneda, p.monto)}</span>
                  <span role="cell" className="min-w-0">
                    <StatusPill tone={info.tone} dot className="max-w-full text-xs"><span className="truncate">{info.label}</span></StatusPill>
                  </span>
                  <span role="cell" className="hidden min-w-0 text-[12.5px] md:block">
                    {p.factura_url ? (
                      <a href={p.factura_url} target="_blank" rel="noopener noreferrer" title="Ver factura" className="relative z-[1] inline-flex items-center gap-1.5 text-success hover:underline">
                        <FileText className="h-[13px] w-[13px]" strokeWidth={1.75} /> Cargada
                      </a>
                    ) : (
                      <span className="text-faint">—</span>
                    )}
                  </span>
                  <ChevronRight className="h-[15px] w-[15px] justify-self-end text-faint" strokeWidth={2} />
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>
    </>
  );
};

export default EdificioPagosTab;
