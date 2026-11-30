import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ReporteCheck {
  label: string;
  ok: boolean;
  /** Informativo: si falta no se marca en rojo (ej. fotos). */
  optional?: boolean;
}

interface NuevoReporteFooterProps {
  title: string;
  checks: ReporteCheck[];
  /** Ya se intentó avanzar: lo obligatorio que falta se marca en rojo. */
  showErrors: boolean;
  onBack?: () => void;
  primaryLabel: string;
  onPrimary: () => void;
  loading?: boolean;
  disabled?: boolean;
}

/** Pie del asistente de reporte: paso actual, lo que falta y los botones Atrás / Siguiente. */
const NuevoReporteFooter = ({ title, checks, showErrors, onBack, primaryLabel, onPrimary, loading, disabled }: NuevoReporteFooterProps) => (
  <div className="flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-3">
    <div className="flex min-w-0 flex-col gap-2">
      <p className="text-[15px] font-medium text-foreground">{title}</p>
      {checks.length > 0 && (
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {checks.map((c) => {
            const falta = !c.ok && !c.optional && showErrors;
            return (
              <li key={c.label} className={cn("flex items-center gap-[7px] text-[13px]", c.ok ? "text-foreground" : falta ? "text-destructive" : "text-muted-foreground")}>
                <span
                  className={cn(
                    "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-primary-foreground transition-colors duration-300",
                    c.ok ? "bg-state-paid" : falta ? "bg-state-overdue" : "bg-[hsl(var(--chart-5))]"
                  )}
                >
                  <Check className={cn("h-[11px] w-[11px]", !c.ok && "opacity-0")} strokeWidth={3} />
                </span>
                {c.label}
                {!c.optional && <span className="sr-only">{c.ok ? " (listo)" : " (falta)"}</span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
    <div className="flex items-center gap-2.5">
      {onBack && (
        <Button type="button" variant="outline" size="lg" onClick={onBack} disabled={loading} className="h-[54px] rounded-[17px] px-[18px]">
          <ArrowLeft strokeWidth={2} />
          Atrás
        </Button>
      )}
      <Button type="button" size="xl" onClick={onPrimary} disabled={disabled || loading} className="h-[54px] gap-2.5 rounded-[17px] px-[26px] [&_svg]:size-[17px]">
        {loading && <Loader2 className="animate-spin" />}
        {primaryLabel}
        {!loading && <ArrowRight strokeWidth={2} />}
      </Button>
    </div>
  </div>
);

export default NuevoReporteFooter;
