import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Conteo } from "./Figuras";

export interface Kpi {
  label: string;
  descripcion: string;
  icono: ElementType;
  valor: number;
  /** Texto en vez del número (p. ej. "38%"). */
  texto?: ReactNode;
}

/** Indicador grande: etiqueta, icono con el tinte del servicio y la cifra que cuenta desde 0. */
export const KpiCard = ({ kpi, style }: { kpi: Kpi; style?: React.CSSProperties }) => (
  <div style={style} className="flex min-h-[140px] min-w-0 animate-enter flex-col justify-between gap-4 rounded-card bg-card px-5 py-[18px] shadow-card transition-shadow duration-300 hover:shadow-card-hover">
    <div className="flex items-start justify-between gap-2.5">
      <span className="text-sm font-medium leading-[19px]">{kpi.label}</span>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
        <kpi.icono className="h-4 w-4" strokeWidth={1.75} />
      </span>
    </div>
    <div>
      <p className="kr-figure text-[40px] leading-none">{kpi.texto ?? <Conteo value={kpi.valor} />}</p>
      <p className="mt-2 text-[12.5px] leading-4 text-muted-foreground">{kpi.descripcion}</p>
    </div>
  </div>
);

export const KpiRow = ({ kpis, className }: { kpis: Kpi[]; className?: string }) => (
  <section aria-label="Indicadores principales" className={cn("grid grid-cols-2 gap-4 md:grid-cols-4", className)}>
    {kpis.map((kpi, i) => (
      <KpiCard key={kpi.label} kpi={kpi} style={{ animationDelay: `${300 + i * 50}ms` }} />
    ))}
  </section>
);
