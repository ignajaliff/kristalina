import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import type { ProximaFecha } from "../metrics";

/** Próximos vencimientos de pago y fechas fijas de facturación. */
const ProximasFechasCard = ({ fechas, className }: { fechas: ProximaFecha[]; className?: string }) => (
  <section className={cn("min-w-0 animate-enter rounded-panel bg-card px-[22px] pb-3 pt-5 shadow-card", className)} style={{ animationDelay: "460ms" }}>
    <div className="flex flex-col gap-1">
      <h2 className="text-[17px] font-medium leading-[22px] tracking-[-0.01em]">Próximas fechas</h2>
      <p className="text-[13px] leading-[18px] text-muted-foreground">Cobranza y facturación</p>
    </div>
    {fechas.length === 0 ? (
      <p className="py-12 text-center text-sm text-muted-foreground">Sin fechas próximas</p>
    ) : (
      <ul className="mt-2.5 flex flex-col divide-y divide-rail">
        {fechas.map((f) => (
          <li key={`${f.fecha.toISOString()}-${f.titulo}`} className="flex items-center gap-3.5 py-[9px]">
            <div className={cn("flex h-[50px] w-12 shrink-0 flex-col items-center justify-center rounded-[14px]", f.general ? "bg-rail text-foreground" : "bg-k1-soft text-k1")}>
              <span className="text-[19px] font-medium leading-5 tracking-[-0.03em] tabular-nums">{f.fecha.getDate()}</span>
              <span className="text-[11.5px] leading-[14px] opacity-85">{format(f.fecha, "MMM", { locale: es }).replace(".", "")}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-pretty text-sm font-medium leading-[19px]">{f.titulo}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
                <span className={cn("h-2 w-2 rounded-full", f.general ? "bg-faint" : "bg-k1")} />
                {f.general ? "Facturación" : "Kristalina K-1"}
              </p>
            </div>
          </li>
        ))}
      </ul>
    )}
  </section>
);

export default ProximasFechasCard;
