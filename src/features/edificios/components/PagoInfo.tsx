import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface PagoDato {
  label: string;
  value: ReactNode;
  /** Clase de color del valor (por defecto, tinta). */
  valueClass?: string;
}

/** Franja con el degradado del servicio: los datos clave del pago en cuatro celdas. */
export const PagoInfoStrip = ({ items }: { items: PagoDato[] }) => (
  <div className="shrink-0 overflow-hidden rounded-[20px] bg-[radial-gradient(120%_140%_at_100%_0%,hsl(var(--brand-from)/0.85)_0%,transparent_55%),linear-gradient(135deg,hsl(var(--brand-to))_0%,hsl(var(--primary))_60%,hsl(var(--brand-from))_100%)] text-primary-foreground">
    <dl className="grid grid-cols-2 gap-px bg-[hsl(var(--primary-foreground)/0.16)] lg:grid-cols-4">
      {items.map((i) => (
        <div key={i.label} className="min-w-0 bg-[hsl(var(--foreground)/0.16)] px-[18px] py-3">
          <dt className="text-[12.5px] text-[hsl(var(--primary-foreground)/0.8)]">{i.label}</dt>
          <dd className="mt-[3px] truncate text-base font-medium tabular-nums">{i.value}</dd>
        </div>
      ))}
    </dl>
  </div>
);

/** Lista etiqueta / valor con separadores suaves. */
export const PagoDatos = ({ items, className }: { items: PagoDato[]; className?: string }) => (
  <dl className={cn("flex flex-col", className)}>
    {items.map((r) => (
      <div key={r.label} className="flex justify-between gap-3.5 border-t border-rail py-2 text-[13.5px] leading-[19px]">
        <dt className="shrink-0 text-muted-foreground">{r.label}</dt>
        <dd className={cn("min-w-0 text-right font-medium [overflow-wrap:anywhere]", r.valueClass ?? "text-foreground")}>{r.value}</dd>
      </div>
    ))}
  </dl>
);
