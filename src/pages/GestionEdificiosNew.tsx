import { useMemo, useState } from "react";
import { Building2 } from "lucide-react";
import FilterPills, { type FilterPillOption } from "@/components/layout/FilterPills";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import SearchField from "@/components/layout/SearchField";
import EdificioCard from "@/features/edificios/components/EdificioCard";
import { ESTADOS_PAGO, estadoActualEdificio, estadoInfo } from "@/features/edificios/estadoActual";
import { useEdificios } from "@/features/edificios/hooks/useEdificios";

/** Gestión de edificios: una tarjeta por edificio instalado, con buscador y filtro por estado de pago. */
const GestionEdificiosNew = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState("");
  const { data: gestionItems, isLoading, isError } = useEdificios();

  // Estado actual de cada edificio y búsqueda por comunidad, administrador o dirección.
  const base = useMemo(() => {
    const searchLower = searchTerm.trim().toLowerCase();
    return (gestionItems ?? [])
      .filter((item) =>
        (item.communityname || "").toLowerCase().includes(searchLower) ||
        (item.adminname || "").toLowerCase().includes(searchLower) ||
        (item.buildingaddress || "").toLowerCase().includes(searchLower))
      .map((item) => ({ item, estado: estadoActualEdificio(item) }));
  }, [gestionItems, searchTerm]);

  const filtrados = estadoFiltro ? base.filter((e) => e.estado === estadoFiltro) : base;

  const opciones: FilterPillOption[] = [
    { value: "", label: "Todos", count: base.length, dotClass: "bg-foreground" },
    ...ESTADOS_PAGO.map((estado) => ({
      value: estado,
      label: estadoInfo(estado).chip,
      count: base.filter((e) => e.estado === estado).length,
      dotClass: estadoInfo(estado).dotClass,
    })),
  ];

  return (
    <PageShell title="Gestión de edificios" description="Información, pagos y reportes de cada edificio instalado">
      <div className="flex flex-wrap items-center gap-2.5">
        <SearchField value={searchTerm} onChange={setSearchTerm} placeholder="Buscar comunidad, administrador o dirección..." className="basis-60" />
        <FilterPills options={opciones} value={estadoFiltro} onChange={setEstadoFiltro} label="Filtrar por estado de pago" />
      </div>

      {isLoading ? (
        <PageState variant="loading" title="Cargando edificios..." />
      ) : isError ? (
        <PageState variant="error" icon={Building2} title="No se pudieron cargar los edificios" description="Recarga la página para volver a intentarlo." />
      ) : (
        <>
          <p className="text-[13.5px] text-muted-foreground">
            {filtrados.length} {filtrados.length === 1 ? "edificio" : "edificios"}
          </p>
          {filtrados.length === 0 ? (
            <PageState
              icon={Building2}
              title="No se encontraron edificios"
              description={base.length === 0 && !searchTerm ? "Los edificios aparecen acá cuando se configura su contrato." : "Prueba con otra búsqueda o cambia el estado."}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtrados.map(({ item, estado }, i) => (
                <EdificioCard key={item.id} item={item} estado={estado} delay={Math.min(i, 8) * 50} />
              ))}
            </div>
          )}
        </>
      )}
    </PageShell>
  );
};

export default GestionEdificiosNew;
