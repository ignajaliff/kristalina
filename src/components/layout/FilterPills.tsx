import { cn } from "@/lib/utils";

export interface FilterPillOption<T extends string = string> {
  value: T;
  label: string;
  count?: number;
  /** Clase de color del punto (ej. "bg-state-paid"). */
  dotClass?: string;
}

interface FilterPillsProps<T extends string> {
  options: FilterPillOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
  className?: string;
}

/** Filtro como píldoras en una línea, con el conteo de cada opción. La activa va en tinta. */
const FilterPills = <T extends string>({ options, value, onChange, label = "Filtrar", className }: FilterPillsProps<T>) => (
  <div role="group" aria-label={label} className={cn("flex max-w-full gap-1 overflow-x-auto rounded-[14px] bg-card p-1 shadow-control", className)}>
    {options.map((o) => {
      const active = o.value === value;
      return (
        <button
          key={o.value}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex h-9 shrink-0 items-center gap-[7px] whitespace-nowrap rounded-[10px] px-3 text-[13.5px] font-medium transition-colors duration-200",
            active ? "bg-foreground text-card" : "text-subtle hover:bg-secondary hover:text-foreground"
          )}
        >
          {o.dotClass && <span className={cn("h-1.5 w-1.5 rounded-full", active ? "bg-card" : o.dotClass)} />}
          {o.label}
          {o.count !== undefined && (
            <span className={cn("flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs tabular-nums", active ? "bg-card/15 text-card" : "bg-rail text-subtle")}>
              {o.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export default FilterPills;
