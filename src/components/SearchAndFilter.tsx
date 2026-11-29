import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Search, X } from "lucide-react";

interface FilterOption {
  label: string;
  key: string;
  options: Array<{ value: string; label: string }>;
}

interface SearchAndFilterProps {
  onSearch: (query: string) => void;
  onFilter: (filters: Record<string, string>) => void;
  filterOptions?: FilterOption[];
  searchPlaceholder?: string;
}

/** Buscador + filtros compactos ("Estado: Todos"). Sin tarjeta: se apoya en el fondo de la página. */
const SearchAndFilter = ({ onSearch, onFilter, filterOptions = [], searchPlaceholder = "Buscar..." }: SearchAndFilterProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    onSearch(value);
  };

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...activeFilters };
    if (value === "all") delete newFilters[key];
    else newFilters[key] = value;
    setActiveFilters(newFilters);
    onFilter(newFilters);
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setActiveFilters({});
    onSearch("");
    onFilter({});
  };

  const hasActiveFilters = searchQuery || Object.keys(activeFilters).length > 0;

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={searchPlaceholder}
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="h-9 pl-9"
          aria-label="Buscar"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {filterOptions.map((option) => {
          const selected = option.options.find((o) => o.value === activeFilters[option.key]);
          return (
            <Select
              key={option.key}
              value={activeFilters[option.key] || "all"}
              onValueChange={(value) => handleFilterChange(option.key, value)}
            >
              <SelectTrigger className="h-9 w-auto gap-2 whitespace-nowrap px-3 text-sm" aria-label={`Filtrar por ${option.label.toLowerCase()}`}>
                <span>
                  <span className="text-muted-foreground">{option.label}:</span>{" "}
                  <span className="font-medium text-foreground">{selected?.label ?? "Todos"}</span>
                </span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {option.options.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        })}

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearAllFilters} className="h-9 gap-1.5 text-muted-foreground">
            <X className="h-4 w-4" />
            Limpiar
          </Button>
        )}
      </div>
    </div>
  );
};

export default SearchAndFilter;
