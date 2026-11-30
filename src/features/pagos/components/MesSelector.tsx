import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { filasDelPeriodo, moverPeriodo, periodoActual, resumenDe, type Periodo } from "../resumenMes";
import type { GestionItem } from "../types";

const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const MESES_CORTOS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
/** Meses de la tira, relativos a hoy: los 5 anteriores, el actual y el siguiente. */
const TIRA = [-5, -4, -3, -2, -1, 0, 1];

const flechaClass =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground transition-colors duration-200 hover:bg-border";

interface MesSelectorProps {
  items: GestionItem[];
  periodo: Periodo;
  onChange: (periodo: Periodo) => void;
}

/** Selector de mes: mes elegido en grande con flechas y una tira de meses con su mini barra de estados. */
const MesSelector = ({ items, periodo, onChange }: MesSelectorProps) => {
  const hoy = periodoActual();
  const esTodos = periodo.mes === "all";
  const esHoy = !esTodos && periodo.mes === hoy.mes && periodo.anio === hoy.anio;
  const esPasado = !esTodos && (periodo.anio < hoy.anio || (periodo.anio === hoy.anio && (periodo.mes as number) < (hoy.mes as number)));

  const tira = useMemo(
    () =>
      TIRA.map((delta) => {
        const p = moverPeriodo(hoy, delta);
        const { total, porEstado } = resumenDe(filasDelPeriodo(items, p));
        const resto = total - porEstado.paid.n - porEstado.over.n;
        return { delta, p, total, pagados: porEstado.paid.n, vencidos: porEstado.over.n, resto };
      }),
    // `hoy` se recalcula en cada render pero solo cambia al cambiar de mes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, hoy.mes, hoy.anio]
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={() => onChange(moverPeriodo(periodo, -1))} aria-label="Mes anterior" className={flechaClass}>
          <ChevronLeft className="h-[18px] w-[18px]" strokeWidth={2} />
        </button>
        <div className="min-w-[168px] text-center sm:min-w-[200px]" aria-live="polite">
          <p className={cn("text-[12.5px] font-medium", esHoy ? "text-primary" : "text-muted-foreground")}>
            {esTodos ? "Próximo pago de cada edificio" : esHoy ? "Mes actual" : esPasado ? "Mes anterior" : "Mes próximo"}
          </p>
          <p className="mt-0.5 text-[26px] leading-[1.1] tracking-[-0.035em] text-foreground">
            {esTodos ? "Pendientes" : `${MESES[periodo.mes as number]} ${periodo.anio}`}
          </p>
        </div>
        <button type="button" onClick={() => onChange(moverPeriodo(periodo, 1))} aria-label="Mes siguiente" className={flechaClass}>
          <ChevronRight className="h-[18px] w-[18px]" strokeWidth={2} />
        </button>
        {!esHoy && (
          <button type="button" onClick={() => onChange(hoy)} className="h-[34px] whitespace-nowrap rounded-full bg-accent px-3 text-[13px] font-medium text-primary">
            Volver a hoy
          </button>
        )}
        {!esTodos && (
          <button
            type="button"
            onClick={() => onChange({ mes: "all", anio: hoy.anio })}
            title="Ver el próximo pago pendiente de cada edificio, sin importar el mes"
            className="h-[34px] whitespace-nowrap rounded-full px-3 text-[13px] font-medium text-subtle transition-colors duration-200 hover:bg-secondary hover:text-foreground"
          >
            Ver pendientes
          </button>
        )}
      </div>

      <div className="grid min-w-0 max-w-[640px] flex-[1_1_520px] grid-cols-7 gap-1.5">
        {tira.map(({ delta, p, total, pagados, vencidos, resto }) => {
          const mes = p.mes as number;
          const activo = !esTodos && mes === periodo.mes && p.anio === periodo.anio;
          const esMesDeHoy = delta === 0;
          const etiqueta = esMesDeHoy ? "Hoy" : delta === 1 ? "Próximo" : vencidos ? `${vencidos} venc.` : "";
          return (
            <button
              key={`${p.anio}-${mes}`}
              type="button"
              onClick={() => onChange(p)}
              title={`${MESES[mes]} ${p.anio}`}
              aria-pressed={activo}
              className={cn(
                "flex min-w-0 flex-col items-center gap-1.5 rounded-[13px] px-1 py-2 transition-[background-color,color,box-shadow] duration-200",
                activo
                  ? "bg-foreground text-card shadow-[0_12px_24px_-14px_hsl(var(--foreground)/0.8)]"
                  : esMesDeHoy
                    ? "bg-card text-foreground shadow-[inset_0_0_0_1.5px_hsl(var(--primary))]"
                    : "bg-card text-foreground shadow-[inset_0_0_0_1px_hsl(var(--line))] hover:bg-muted"
              )}
            >
              <span className={cn("whitespace-nowrap text-[13px]", activo || esMesDeHoy ? "font-semibold" : "font-medium")}>
                {MESES_CORTOS[mes]}
                {p.anio !== hoy.anio ? ` '${String(p.anio).slice(2)}` : ""}
              </span>
              <span className="flex h-1 w-full max-w-[46px] gap-0.5" aria-hidden>
                {total === 0 ? (
                  <span className="flex-1 rounded-full bg-line" />
                ) : (
                  <>
                    {pagados > 0 && <span className="rounded-full bg-state-paid" style={{ flex: pagados }} />}
                    {vencidos > 0 && <span className="rounded-full bg-state-overdue" style={{ flex: vencidos }} />}
                    {resto > 0 && <span className="rounded-full bg-[hsl(var(--chart-5))]" style={{ flex: resto }} />}
                  </>
                )}
              </span>
              <span
                className={cn(
                  "h-[13px] max-w-full truncate text-[11.5px] leading-[13px]",
                  activo ? "text-card/80" : esMesDeHoy ? "text-primary" : delta === 1 ? "text-muted-foreground" : "text-destructive"
                )}
              >
                {etiqueta}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MesSelector;
