import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import FilterPills, { type FilterPillOption } from "@/components/layout/FilterPills";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import SearchField from "@/components/layout/SearchField";
import MesSelector from "@/features/pagos/components/MesSelector";
import MontosMes from "@/features/pagos/components/MontosMes";
import PagosTable from "@/features/pagos/components/PagosTable";
import { useFacturaEmailStatus } from "@/features/pagos/emailStatusStore";
import { CLAVE_UI, CLAVES_FILTRO, estadoUi, type EstadoClave } from "@/features/pagos/estadoUi";
import { useGestionLista } from "@/features/pagos/hooks/useGestionPagos";
import { filasDelPeriodo, periodoActual, resumenDe, type Periodo } from "@/features/pagos/resumenMes";

type FiltroEstado = "all" | EstadoClave;

// Páginas internas: /admin/gestion/:id/editar, /:id/pagos/:mes/confirmar y
// /:id/pagos/:mes/emitir-factura (lógica en src/features/pagos/).

/** Gestión de pagos: selector de mes, montos por estado y la lista de edificios con su acción del mes. */
const GestionPagos = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<FiltroEstado>("all");
  const [periodo, setPeriodo] = useState<Periodo>(periodoActual);
  // Edificio recién confirmado (lo pasa "Confirmar pago" al volver): su fila se ilumina un momento.
  const [justPaidId, setJustPaidId] = useState<string | null>(() => (location.state as { justPaid?: string } | null)?.justPaid ?? null);
  // Estado del envío del email de factura por edificio (se muestra en la fila).
  const emailStatusById = useFacturaEmailStatus();

  const { data: gestionItems, isLoading, isError } = useGestionLista();

  useEffect(() => {
    if (!justPaidId) return;
    navigate(location.pathname, { replace: true, state: null });
    const timer = setTimeout(() => setJustPaidId(null), 2600);
    return () => clearTimeout(timer);
    // Solo al montar: limpia el aviso de la navegación para que no se repita al recargar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const items = useMemo(() => gestionItems ?? [], [gestionItems]);
  // Filas del período con la misma regla de siempre (getRelevantPago por edificio).
  const delPeriodo = useMemo(() => filasDelPeriodo(items, periodo), [items, periodo]);
  const resumen = useMemo(() => resumenDe(delPeriodo), [delPeriodo]);

  const buscadas = useMemo(() => {
    const searchLower = searchTerm.trim().toLowerCase();
    if (!searchLower) return delPeriodo;
    return delPeriodo.filter(({ item }) =>
      [item.communityname, item.adminname, item.buildingaddress].some((v) => (v || "").toLowerCase().includes(searchLower))
    );
  }, [delPeriodo, searchTerm]);

  const visibles = useMemo(
    () => (statusFilter === "all" ? buscadas : buscadas.filter((f) => estadoUi(f.estadoDisplay).clave === statusFilter)),
    [buscadas, statusFilter]
  );

  const opciones: FilterPillOption<FiltroEstado>[] = [
    { value: "all", label: "Todos", count: buscadas.length, dotClass: "bg-foreground" },
    ...CLAVES_FILTRO.map((clave) => ({
      value: clave,
      label: CLAVE_UI[clave].chip,
      count: buscadas.filter((f) => estadoUi(f.estadoDisplay).clave === clave).length,
      dotClass: CLAVE_UI[clave].dot,
    })),
  ];

  const hayFiltros = !!searchTerm || statusFilter !== "all";

  return (
    <PageShell title="Gestión de pagos" description="Pagos de renta y estado de los edificios instalados">
      <section className="flex flex-col gap-3.5 rounded-card bg-card px-[18px] py-4 shadow-card" aria-label="Período y montos">
        <MesSelector items={items} periodo={periodo} onChange={setPeriodo} />
        <MontosMes resumen={resumen} />
      </section>

      <div className="flex flex-wrap items-center gap-2.5">
        <SearchField value={searchTerm} onChange={setSearchTerm} placeholder="Buscar comunidad, administrador o dirección..." className="basis-56" />
        <FilterPills<FiltroEstado> options={opciones} value={statusFilter} onChange={setStatusFilter} label="Filtrar por estado" />
        {hayFiltros && (
          <Button
            variant="ghost"
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("all");
            }}
            className="h-11 gap-1.5 rounded-[14px] text-[13.5px] font-normal hover:bg-transparent"
          >
            <X className="h-4 w-4" />
            Limpiar
          </Button>
        )}
      </div>

      {isLoading ? (
        <PageState variant="loading" title="Cargando edificios..." />
      ) : isError ? (
        <PageState variant="error" icon={AlertTriangle} title="No se pudieron cargar los pagos" description="Recarga la página para volver a intentarlo." />
      ) : (
        <PagosTable filas={visibles} emailStatusById={emailStatusById} justPaidId={justPaidId} />
      )}
    </PageShell>
  );
};

export default GestionPagos;
