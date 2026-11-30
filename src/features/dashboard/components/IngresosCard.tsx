import { Link } from "react-router-dom";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import StripedBar from "@/components/layout/StripedBar";
import { cn } from "@/lib/utils";
import { formatMontos, plural } from "../format";
import { avanceDeCobro, type Grupo, type ResumenMes } from "../metrics";
import { MontoFigura } from "./Figuras";

interface IngresosCardProps {
  mes: string;
  resumen: ResumenMes;
  /** Enlace a Gestión de pagos (solo K-1). */
  to?: string;
  /** El servicio todavía no tiene datos en el sistema. */
  sinDatos?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const FILAS: { clave: "pagado" | "porCobrar" | "vencido"; label: string; barClass: string }[] = [
  { clave: "pagado", label: "Pagado", barClass: "bg-state-paid" },
  { clave: "porCobrar", label: "Por cobrar", barClass: "bg-state-upcoming" },
  { clave: "vencido", label: "Vencido", barClass: "bg-state-overdue" },
];

const edificios = (g: Grupo) => `${g.n} ${plural(g.n, "edificio", "edificios")}`;

/** Ingresos del mes: lo pagado frente a lo esperado, con una barra rayada por estado. */
const IngresosCard = ({ mes, resumen, to, sinDatos, className, style }: IngresosCardProps) => {
  const { pct, base } = avanceDeCobro(resumen.pagado, resumen.total);

  return (
    <section style={style} className={cn("flex min-w-0 animate-enter flex-col rounded-card bg-card px-[22px] py-5 shadow-card", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-[17px] font-medium leading-[22px] tracking-[-0.01em]">Ingresos del mes</h2>
          <p className="text-[13px] leading-[18px] text-muted-foreground">
            {mes} · {sinDatos ? "Sin datos todavía" : edificios(resumen.total)}
          </p>
        </div>
        {to && (
          <Link
            to={to}
            title="Ver gestión de pagos"
            aria-label="Ver gestión de pagos"
            className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors duration-200 hover:border-foreground hover:bg-foreground hover:text-card"
          >
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        )}
      </div>

      <div className="mt-[22px] flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
        <MontoFigura montos={resumen.pagado.montos} className="kr-figure text-[44px] leading-none" ufClassName="text-subtle" />
        {resumen.total.n > 0 && (
          <span className="flex h-7 items-center gap-1.5 rounded-full bg-card px-2.5 text-[12.5px] font-medium text-success shadow-control">
            <ArrowUp className="h-[13px] w-[13px]" strokeWidth={2.25} />
            {Math.round(pct)}% {base === "dinero" ? "cobrado" : "de los pagos"}
          </span>
        )}
      </div>
      <p className="mt-2 text-[13px] text-muted-foreground">
        Pagado de <span className="font-medium text-foreground">{formatMontos(resumen.total.montos)}</span> esperados
      </p>

      <div className="mb-4 mt-[18px] h-px bg-line" />

      <div className="flex flex-col gap-4">
        {FILAS.map((fila, i) => {
          const grupo = resumen[fila.clave];
          return (
            <div key={fila.clave} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm text-subtle">
                  {fila.label} <span className="text-[12.5px] text-muted-foreground">· {edificios(grupo)}</span>
                </span>
                <span className="text-sm font-semibold tabular-nums">{formatMontos(grupo.montos)}</span>
              </div>
              <StripedBar value={avanceDeCobro(grupo, resumen.total).pct} barClass={fila.barClass} animated label={fila.label} className={i ? "[&>div]:delay-150" : undefined} />
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default IngresosCard;
