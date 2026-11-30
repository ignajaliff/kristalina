import { cn } from "@/lib/utils";
import { CLAVE_UI, CLAVES } from "../estadoUi";
import { formatPesos, formatUF, type ResumenPeriodo } from "../resumenMes";

const plural = (n: number) => `${n} ${n === 1 ? "edificio" : "edificios"}`;

/** Montos del período: tarjeta oscura con los edificios que pagaron y una tarjeta por estado con su dinero. */
const MontosMes = ({ resumen }: { resumen: ResumenPeriodo }) => {
  const { total, porEstado } = resumen;
  const pagados = porEstado.paid.n;
  const porCobrar = porEstado.over.n;
  const pct = total ? Math.round((pagados / total) * 100) : 0;

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 min-[1340px]:grid-cols-[minmax(0,1.15fr)_repeat(5,minmax(0,1fr))]">
      <div className="col-span-2 flex min-w-0 flex-col justify-between gap-2 rounded-2xl bg-foreground px-[15px] py-[13px] text-card sm:col-span-3 min-[1340px]:col-span-1">
        <span className="text-[12.5px] text-card/80">Edificios que pagaron</span>
        <div className="flex items-baseline gap-1.5">
          <span className="text-[32px] leading-none tracking-[-0.04em] tabular-nums">{pagados}</span>
          <span className="text-lg text-card/60 tabular-nums">/ {total}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-card/15" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Edificios al día">
          <div className="h-full rounded-full bg-state-paid transition-[width] duration-700 ease-kr" style={{ width: `${pct}%` }} />
        </div>
        <span className="truncate text-[12.5px] text-card/80">
          {total ? `${porCobrar ? `${porCobrar} por cobrar · ` : ""}${pct}% al día` : "Sin pagos este mes"}
        </span>
      </div>

      {CLAVES.map((clave) => {
        const ui = CLAVE_UI[clave];
        const { n, pesos, uf } = porEstado[clave];
        return (
          <div key={clave} title={ui.label} className={cn("flex min-w-0 flex-col gap-[7px] rounded-2xl px-3.5 py-3", ui.card)}>
            <div className="h-[5px] overflow-hidden rounded-full bg-foreground/[0.07]" aria-hidden>
              <div className={cn("h-full rounded-full transition-[width] duration-700 ease-kr", ui.dot)} style={{ width: `${total ? (n / total) * 100 : 0}%` }} />
            </div>
            <span className={cn("truncate text-[12.5px] font-medium", ui.text)}>{ui.label}</span>
            <span className="whitespace-nowrap text-xl leading-[1.1] tracking-[-0.03em] tabular-nums text-foreground">
              {pesos > 0 ? formatPesos(pesos) : uf > 0 ? formatUF(uf) : "$0"}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {plural(n)}
              {pesos > 0 && uf > 0 ? ` · + ${formatUF(uf)}` : ""}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default MontosMes;
