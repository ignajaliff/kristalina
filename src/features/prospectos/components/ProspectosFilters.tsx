import { X } from "lucide-react";
import FilterPills, { type FilterPillOption } from "@/components/layout/FilterPills";
import FilterSelect from "@/components/layout/FilterSelect";
import SearchField from "@/components/layout/SearchField";
import { FILTROS_VACIOS, type FiltrosProspectos } from "../filtros";
import { ESTADO_LABEL, ESTADOS_PROSPECTO, PERIODOS, TIPOS_EDIFICIO } from "../types";

interface ProspectosFiltersProps {
  filtros: FiltrosProspectos;
  onChange: (filtros: FiltrosProspectos) => void;
  /** Cantidad por estado con los demás filtros aplicados (la clave "" es el total). */
  conteos: Record<string, number>;
}

/** Buscador, estado como píldoras con conteo y filtros de tipo e ingreso, todo en una línea. */
const ProspectosFilters = ({ filtros, onChange, conteos }: ProspectosFiltersProps) => {
  const set = (cambios: Partial<FiltrosProspectos>) => onChange({ ...filtros, ...cambios });
  const hayFiltros = !!(filtros.query || filtros.estado || filtros.tipo || filtros.periodo);

  const estados: FilterPillOption[] = [
    { value: "", label: "Todos", count: conteos[""] ?? 0 },
    ...ESTADOS_PROSPECTO.map((e) => ({ value: e as string, label: ESTADO_LABEL[e], count: conteos[e] ?? 0 })),
  ];

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <SearchField
        value={filtros.query}
        onChange={(query) => set({ query })}
        placeholder="Buscar por comunidad, administrador, email, dirección o vendedor..."
      />
      <FilterPills options={estados} value={filtros.estado} onChange={(estado) => set({ estado })} label="Filtrar por estado" />
      <FilterSelect label="Tipo" value={filtros.tipo} onChange={(tipo) => set({ tipo })} options={TIPOS_EDIFICIO} />
      <FilterSelect label="Ingreso" value={filtros.periodo} onChange={(periodo) => set({ periodo })} options={PERIODOS} />
      {hayFiltros && (
        <button
          type="button"
          onClick={() => onChange(FILTROS_VACIOS)}
          className="flex h-11 items-center gap-1.5 rounded-[14px] px-3 text-[13.5px] text-subtle transition-colors hover:text-foreground"
        >
          <X className="h-[15px] w-[15px]" strokeWidth={2} />
          Limpiar
        </button>
      )}
    </div>
  );
};

export default ProspectosFilters;
