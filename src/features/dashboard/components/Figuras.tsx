import { CalendarDays } from "lucide-react";
import { useCountUp } from "@/hooks/useCountUp";
import { cn } from "@/lib/utils";
import { formatClp, formatUf, hoyTexto, type Montos } from "../format";

/** Número entero que cuenta desde 0. */
export const Conteo = ({ value, className }: { value: number; className?: string }) => {
  const actual = useCountUp(value);
  return <span className={cn("tabular-nums", className)}>{actual.toLocaleString("es-CL")}</span>;
};

interface MontoFiguraProps {
  montos: Montos;
  className?: string;
  /** Clase de la parte en UF cuando hay las dos monedas. */
  ufClassName?: string;
}

/** Monto que cuenta desde 0. Con pesos y UF muestra los dos, sin sumarlos. */
export const MontoFigura = ({ montos, className, ufClassName }: MontoFiguraProps) => {
  const clp = useCountUp(montos.clp);
  const uf = useCountUp(montos.uf, { decimals: 2 });
  const soloUf = montos.clp === 0 && montos.uf > 0;
  return (
    <span className={cn("tabular-nums", className)}>
      {soloUf ? formatUf(uf) : formatClp(clp)}
      {!soloUf && montos.uf > 0 && <span className={cn("ml-2 whitespace-nowrap text-[0.45em] tracking-normal", ufClassName)}>+ {formatUf(uf)}</span>}
    </span>
  );
};

/** Píldora blanca con la fecha de hoy, a la derecha del título. */
export const FechaChip = () => (
  <div className="flex h-9 items-center gap-2 rounded-full bg-card px-3.5 text-[13px] text-subtle shadow-card">
    <CalendarDays className="h-[15px] w-[15px]" strokeWidth={1.75} />
    <span>{hoyTexto()}</span>
  </div>
);
