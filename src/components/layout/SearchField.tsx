import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

/** Buscador blanco apoyado sobre el lienzo (44px, radio 14). */
const SearchField = ({ value, onChange, placeholder = "Buscar...", className }: SearchFieldProps) => (
  <label className={cn("relative block min-w-0 flex-1 basis-80", className)}>
    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" strokeWidth={1.75} />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Buscar"
      placeholder={placeholder}
      className="h-11 w-full rounded-[14px] border-0 bg-card pl-10 pr-3.5 text-sm text-foreground shadow-control outline-none transition-shadow duration-200 focus:shadow-[0_0_0_1px_hsl(var(--subtle)),0_0_0_4px_rgb(21_25_55/0.06)] [&::-webkit-search-cancel-button]:appearance-none"
    />
  </label>
);

export default SearchField;
