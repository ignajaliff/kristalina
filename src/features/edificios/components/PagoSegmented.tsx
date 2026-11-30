import { cn } from "@/lib/utils";

interface SegmentedOption<T> {
  value: T;
  label: string;
  /** Clase de color del texto cuando está elegida (por defecto, tinta). */
  activeClass?: string;
}

interface SegmentedProps<T> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: SegmentedOption<T>[];
  className?: string;
}

/** Selector de dos o tres opciones en una pista gris (Pagado / No pagado, Sí / No). */
const Segmented = <T extends string | boolean>({ label, value, onChange, options, className }: SegmentedProps<T>) => (
  <div role="radiogroup" aria-label={label} className={cn("flex gap-1 rounded-xl bg-rail p-[3px]", className)}>
    {options.map((o) => {
      const active = o.value === value;
      return (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={active}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-9 flex-1 whitespace-nowrap rounded-[9px] px-3 text-[13px] font-medium transition-all duration-200",
            active ? cn("bg-card shadow-[0_1px_3px_rgb(21_25_55/0.12)]", o.activeClass ?? "text-foreground") : "text-muted-foreground hover:text-foreground"
          )}
        >
          {o.label}
        </button>
      );
    })}
  </div>
);

export default Segmented;
