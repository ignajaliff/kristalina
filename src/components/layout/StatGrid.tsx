import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Tarjeta única dividida en celdas de métricas (estilo dashboard). */
export const StatGrid = ({ children, className, label = "Indicadores principales" }: { children: ReactNode; className?: string; label?: string }) => (
  <section
    aria-label={label}
    className={cn("grid grid-cols-1 gap-px overflow-hidden rounded-xl border bg-border shadow-sm sm:grid-cols-2", className)}
  >
    {children}
  </section>
);

interface StatGridItemProps {
  title: string;
  value: string;
  description?: string;
  icon: ElementType;
  className?: string;
}

export const StatGridItem = ({ title, value, description, icon: Icon, className }: StatGridItemProps) => (
  <div className={cn("bg-card p-6", className)}>
    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full border bg-card">
      <Icon className="h-[18px] w-[18px] text-primary" strokeWidth={1.75} />
    </div>
    <p className="text-sm text-muted-foreground">{title}</p>
    <p className="mt-1 truncate text-[28px] font-semibold leading-tight tracking-tight tabular-nums text-foreground">{value}</p>
    {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
  </div>
);
