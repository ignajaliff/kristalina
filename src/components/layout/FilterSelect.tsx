import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface FilterSelectProps {
  label: string;
  /** Valor elegido; "" o "all" significa "Todos". */
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  allLabel?: string;
  className?: string;
}

/** Filtro desplegable que muestra "Etiqueta: valor" (blanco, 44px). */
const FilterSelect = ({ label, value, onChange, options, allLabel = "Todos", className }: FilterSelectProps) => {
  const selected = options.find((o) => o.value === value);
  return (
    <Select value={selected ? value : "all"} onValueChange={(v) => onChange(v === "all" ? "" : v)}>
      <SelectTrigger
        aria-label={`Filtrar por ${label.toLowerCase()}`}
        className={cn("h-11 w-auto shrink-0 gap-2 whitespace-nowrap rounded-[14px] border-0 bg-card px-3 text-[13.5px] shadow-control focus:bg-card", className)}
      >
        <span>
          <span className="text-muted-foreground">{label}:</span> <span className="font-medium text-foreground">{selected?.label ?? allLabel}</span>
        </span>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{allLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default FilterSelect;
