import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WizardStep {
  title: string;
  description?: string;
}

interface StepRailProps {
  steps: WizardStep[];
  /** Índice (desde 0) del paso actual. */
  current: number;
  /** Todos los pasos terminados (pantalla de éxito). */
  allDone?: boolean;
  /** Volver a un paso ya completado. */
  onStepClick?: (index: number) => void;
}

/** Riel vertical de pasos de un asistente (Captura cliente, Nuevo reporte). */
export const StepRail = ({ steps, current, allDone, onStepClick }: StepRailProps) => (
  <ol className="flex flex-col">
    {steps.map((step, i) => {
      const done = allDone || i < current;
      const now = !allDone && i === current;
      const last = i === steps.length - 1;
      const clickable = done && !allDone && !!onStepClick;
      return (
        <li key={step.title} className="flex gap-3.5" aria-current={now ? "step" : undefined}>
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={clickable ? () => onStepClick(i) : undefined}
              disabled={!clickable}
              aria-label={`Paso ${i + 1}: ${step.title}${done ? " (completado)" : ""}`}
              className={cn(
                "flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-[13px] font-semibold transition-all duration-300 ease-kr",
                done && "bg-primary text-primary-foreground",
                now && "bg-card text-primary shadow-[0_0_0_2px_hsl(var(--primary)),0_0_0_6px_hsl(var(--primary)/0.18)]",
                !done && !now && "bg-rail text-muted-foreground",
                clickable ? "cursor-pointer" : "cursor-default"
              )}
            >
              {done ? <Check className="h-[15px] w-[15px]" strokeWidth={2.5} /> : i + 1}
            </button>
            {!last && (
              <div className="my-1 h-10 w-0.5 overflow-hidden rounded-sm bg-input">
                <div className={cn("w-full bg-primary transition-[height] duration-500 ease-kr", done ? "h-full" : "h-0")} />
              </div>
            )}
          </div>
          <div className="min-w-0 pt-1.5">
            <p className={cn("text-sm font-medium leading-5 transition-colors duration-300", done || now ? "text-foreground" : "text-muted-foreground")}>{step.title}</p>
            {step.description && <p className="mt-0.5 max-w-[190px] truncate text-[12.5px] leading-[17px] text-muted-foreground">{step.description}</p>}
          </div>
        </li>
      );
    })}
  </ol>
);

interface WizardCardProps extends StepRailProps {
  /** Contenido del paso actual. */
  children: ReactNode;
  /** Pie con los botones Atrás / Siguiente. */
  footer?: ReactNode;
  className?: string;
}

/**
 * Tarjeta de asistente: riel de pasos a la izquierda (escritorio) o barra de progreso
 * por segmentos arriba (celular), el paso actual y un pie para los botones.
 */
export const WizardCard = ({ steps, current, allDone, onStepClick, children, footer, className }: WizardCardProps) => {
  const visible = Math.min(current, steps.length - 1);
  return (
    <section className={cn("grid min-w-0 overflow-hidden rounded-panel bg-card shadow-card lg:grid-cols-[236px_minmax(0,1fr)]", className)}>
      <aside className="hidden flex-col gap-[22px] border-r border-line bg-gradient-to-b from-muted to-secondary px-6 py-[30px] lg:flex">
        <p className="text-[12.5px] text-muted-foreground">
          Paso {visible + 1} de {steps.length}
        </p>
        <StepRail steps={steps} current={current} allDone={allDone} onStepClick={onStepClick} />
      </aside>

      <div className="flex min-h-0 min-w-0 flex-col">
        <div className="flex flex-col gap-2.5 px-5 pt-5 lg:hidden">
          <div className="flex gap-1.5" aria-hidden>
            {steps.map((s, i) => (
              <span key={s.title} className="h-1 flex-1 overflow-hidden rounded-full bg-rail">
                <span className={cn("block h-full bg-primary transition-[width] duration-500 ease-kr", allDone || i < current ? "w-full" : i === current ? "w-1/2" : "w-0")} />
              </span>
            ))}
          </div>
          <p className="text-[12.5px] text-muted-foreground">
            Paso {visible + 1} de {steps.length} · <span className="font-medium text-foreground">{steps[visible]?.title}</span>
          </p>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 lg:px-9 lg:py-8">{children}</div>
        {footer && <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line px-5 py-4 lg:px-9">{footer}</div>}
      </div>
    </section>
  );
};
