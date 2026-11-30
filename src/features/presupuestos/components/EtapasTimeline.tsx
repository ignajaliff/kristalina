import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PasoTimeline {
  label: string;
  /** Fecha del hito o "Pendiente". */
  fecha: string;
  done: boolean;
}

/** Línea de tiempo de las 4 etapas del seguimiento, con sus fechas. */
const EtapasTimeline = ({ pasos, action }: { pasos: PasoTimeline[]; action?: ReactNode }) => {
  const actual = pasos.findIndex((p) => !p.done);
  return (
    <section className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3.5 rounded-[20px] bg-card px-[18px] py-3.5 shadow-card">
      <ol className="grid min-w-0 flex-[1_1_520px] grid-cols-2 gap-2.5 sm:grid-cols-4" aria-label="Etapas del seguimiento">
        {pasos.map((paso, i) => {
          const now = i === actual;
          return (
            <li key={paso.label} className="flex min-w-0 flex-col gap-2" aria-current={now ? "step" : undefined}>
              <span className={cn("h-[5px] rounded-full", paso.done ? "bg-primary" : now ? "bg-primary/20" : "bg-line")} />
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={cn(
                    "flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[11.5px] font-semibold",
                    paso.done && "bg-primary text-primary-foreground",
                    !paso.done && now && "bg-card text-primary shadow-[inset_0_0_0_2px_hsl(var(--primary))]",
                    !paso.done && !now && "bg-card text-faint shadow-[inset_0_0_0_1.5px_hsl(var(--chart-5))]"
                  )}
                >
                  {paso.done ? <Check className="h-3 w-3" strokeWidth={3} /> : i + 1}
                </span>
                <div className="min-w-0">
                  <p className={cn("truncate text-[13px]", now ? "font-medium" : "font-normal", paso.done || now ? "text-foreground" : "text-muted-foreground")}>
                    {paso.label}
                    <span className="sr-only">{paso.done ? " (completado)" : ""}</span>
                  </p>
                  <p className="mt-px text-xs text-muted-foreground">{paso.fecha}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      {action}
    </section>
  );
};

export default EtapasTimeline;
