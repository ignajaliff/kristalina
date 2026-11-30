import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface OpcionRadioProps {
  activa: boolean;
  onSelect: () => void;
  title?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Opción de un grupo excluyente dibujada como botón con su círculo de radio
 * (moneda, modo del documento). Va dentro de un contenedor `role="radiogroup"`.
 */
const OpcionRadio = ({ activa, onSelect, title, className, children }: OpcionRadioProps) => (
  <button
    type="button"
    role="radio"
    aria-checked={activa}
    title={title}
    onClick={onSelect}
    className={cn(
      "flex items-center gap-2 rounded-xl text-left text-sm text-foreground transition-all duration-200",
      activa ? "bg-accent shadow-[0_0_0_1.5px_hsl(var(--primary))]" : "bg-card shadow-[0_0_0_1px_hsl(var(--border))] hover:shadow-[0_0_0_1px_hsl(var(--subtle))]",
      className
    )}
  >
    <span aria-hidden className={cn("h-4 w-4 shrink-0 rounded-full bg-card", activa ? "border-[5px] border-primary" : "border-[1.5px] border-[hsl(var(--chart-5))]")} />
    {children}
  </button>
);

export default OpcionRadio;
