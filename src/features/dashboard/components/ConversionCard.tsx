import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import StripedBar from "@/components/layout/StripedBar";
import { cn } from "@/lib/utils";
import { plural } from "../format";
import { Conteo } from "./Figuras";

interface ConversionCardProps {
  enviados: number;
  aceptados: number;
  to: string;
  className?: string;
  style?: React.CSSProperties;
}

/** Tasa de conversión del vendedor: presupuestos aceptados sobre los que siguen enviados. */
const ConversionCard = ({ enviados, aceptados, to, className, style }: ConversionCardProps) => {
  const tasa = enviados > 0 ? Math.round((aceptados / enviados) * 100) : 0;
  const maximo = Math.max(enviados, aceptados, 1);
  const filas = [
    { label: "Enviados", n: enviados, barClass: "bg-state-upcoming" },
    { label: "Aceptados", n: aceptados, barClass: "bg-state-paid" },
  ];

  return (
    <section style={style} className={cn("flex min-w-0 animate-enter flex-col rounded-card bg-card px-[22px] py-5 shadow-card", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-[17px] font-medium leading-[22px] tracking-[-0.01em]">Tasa de conversión</h2>
          <p className="text-[13px] leading-[18px] text-muted-foreground">Aceptados sobre enviados</p>
        </div>
        <Link
          to={to}
          title="Ver presupuestos"
          aria-label="Ver presupuestos"
          className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors duration-200 hover:border-foreground hover:bg-foreground hover:text-card"
        >
          <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
        </Link>
      </div>

      <p className="kr-figure mt-[22px] text-[44px] leading-none">
        <Conteo value={tasa} />%
      </p>

      <div className="mb-4 mt-[18px] h-px bg-line" />

      <div className="flex flex-col gap-4">
        {filas.map((f) => (
          <div key={f.label} className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm text-subtle">{f.label}</span>
              <span className="text-sm font-semibold tabular-nums">
                {f.n} {plural(f.n, "presupuesto", "presupuestos")}
              </span>
            </div>
            <StripedBar value={(f.n / maximo) * 100} barClass={f.barClass} animated label={f.label} />
          </div>
        ))}
      </div>
    </section>
  );
};

export default ConversionCard;
