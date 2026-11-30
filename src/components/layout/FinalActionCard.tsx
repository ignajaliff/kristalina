import type { ReactNode } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface FinalCheck {
  label: string;
  ok: boolean;
}

interface FinalActionCardProps {
  title: ReactNode;
  /** Lo que hace falta para poder confirmar: verde si está, rojo si falta. */
  checks?: FinalCheck[];
  buttonLabel: string;
  loadingLabel?: string;
  loading?: boolean;
  disabled?: boolean;
  /** Por defecto el botón es `type="submit"`. */
  onClick?: () => void;
  variant?: ButtonProps["variant"];
  /** Icono a la derecha del texto (por defecto una flecha). */
  icon?: ReactNode;
  className?: string;
}

/** Tarjeta final de un formulario: lista de lo que falta y el botón grande de la acción principal. */
const FinalActionCard = ({ title, checks = [], buttonLabel, loadingLabel, loading, disabled, onClick, variant, icon, className }: FinalActionCardProps) => (
  <section className={cn("flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-4 rounded-card bg-card py-[18px] pl-[22px] pr-[18px] shadow-card", className)}>
    <div className="flex min-w-0 flex-col gap-2.5">
      <p className="text-[15px] font-medium text-foreground">{title}</p>
      {checks.length > 0 && (
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {checks.map((c) => (
            <li key={c.label} className={cn("flex items-center gap-[7px] text-[13px]", c.ok ? "text-subtle" : "text-destructive")}>
              <span className={cn("flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-primary-foreground transition-colors duration-300", c.ok ? "bg-state-paid" : "bg-state-overdue")}>
                <Check className={cn("h-[11px] w-[11px]", !c.ok && "opacity-0")} strokeWidth={3} />
              </span>
              {c.label}
              <span className="sr-only">{c.ok ? " (listo)" : " (falta)"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
    <Button type={onClick ? "button" : "submit"} size="xl" variant={variant} onClick={onClick} disabled={disabled || loading} className="gap-2.5 [&_svg]:size-[17px]">
      {loading && <Loader2 className="animate-spin" />}
      {loading ? (loadingLabel ?? buttonLabel) : buttonLabel}
      {!loading && (icon ?? <ArrowRight strokeWidth={2} />)}
    </Button>
  </section>
);

export default FinalActionCard;
