import { cn } from "@/lib/utils";

export interface InfoStripItem {
  label: string;
  value: string;
  hint?: string;
}

/** Franja con el degradado del servicio y los datos clave del registro (solo lectura). */
const InfoStrip = ({ items, className }: { items: InfoStripItem[]; className?: string }) => (
  <div className={cn("bg-brand shrink-0 overflow-hidden rounded-[20px] text-primary-foreground", className)}>
    <dl className="grid grid-cols-2 gap-px bg-primary-foreground/[0.16] lg:grid-cols-4">
    {items.map((item) => (
      <div key={item.label} className="min-w-0 bg-[hsl(var(--brand-to)/0.6)] px-[18px] py-3">
        <dt className="text-[12.5px] text-primary-foreground/80">{item.label}</dt>
        <dd className="mt-[3px] truncate text-[15px] font-medium" title={item.value}>{item.value}</dd>
        {item.hint && <dd className="truncate text-[12.5px] text-primary-foreground/80" title={item.hint}>{item.hint}</dd>}
      </div>
    ))}
    </dl>
  </div>
);

export default InfoStrip;
