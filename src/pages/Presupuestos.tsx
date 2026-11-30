import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import FilterSelect from "@/components/layout/FilterSelect";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import SearchField from "@/components/layout/SearchField";
import EtapaCards, { type FiltroEtapa } from "@/features/presupuestos/components/EtapaCards";
import RegistrosTable from "@/features/presupuestos/components/RegistrosTable";
import { usePresupuestosScope, useRegistros } from "@/features/presupuestos/hooks/useRegistros";
import { ORDEN_ETAPAS, etapaDe, type Etapa, type Registro } from "@/features/presupuestos/registro";

/**
 * Presupuestos y contratos: un solo CRM desde el presupuesto enviado hasta la instalación.
 * Une "Presupuestos enviados" y "Gestión de contratos". El vendedor ve solo sus registros.
 */
const Presupuestos = () => {
  const navigate = useNavigate();
  const { base, isSeller, vendedorId, vendedorNombre } = usePresupuestosScope();
  const { data: registros = [], isLoading, isError } = useRegistros({ isSeller, vendedorId });
  const [query, setQuery] = useState("");
  const [etapa, setEtapa] = useState<FiltroEtapa>("");
  const [vendedor, setVendedor] = useState("");

  const vendedores = useMemo(
    () => [...new Set(registros.map((r) => r.quote.vendedor).filter((v): v is string => !!v))].sort().map((v) => ({ value: v, label: v })),
    [registros]
  );

  // Búsqueda y vendedor filtran también los conteos de las tarjetas; la etapa solo la tabla.
  const baseFiltrada = useMemo(() => {
    const q = query.trim().toLowerCase();
    return registros.filter(
      (r) =>
        (!vendedor || r.quote.vendedor === vendedor) &&
        (!q || [r.quote.communityname, r.quote.buildingaddress, r.quote.adminname, r.quote.vendedor].some((v) => v?.toLowerCase().includes(q)))
    );
  }, [registros, query, vendedor]);

  const conteo = useMemo(() => {
    const inicial = Object.fromEntries(ORDEN_ETAPAS.map((e) => [e, 0])) as Record<Etapa, number>;
    for (const r of baseFiltrada) inicial[etapaDe(r)] += 1;
    return inicial;
  }, [baseFiltrada]);

  const lista = etapa ? baseFiltrada.filter((r) => etapaDe(r) === etapa) : baseFiltrada;

  const abrir = (r: Registro) => navigate(`${base}/${r.id}`);

  const siguiente = (r: Registro, etapaActual: Etapa) => {
    if (etapaActual === "enviado") navigate(`${base}/${r.id}/aceptar`);
    // "Marcar firmado" y "Registrar instalación" abren el detalle con ese paso ya marcado, sin guardar.
    else navigate(`${base}/${r.id}`, { state: { paso: etapaActual } });
  };

  return (
    <PageShell
      title="Presupuestos y contratos"
      description={
        <>
          Seguimiento desde el presupuesto enviado hasta la instalación de equipos
          {isSeller && vendedorNombre && <span className="text-foreground"> · Vendedor: {vendedorNombre}</span>}
        </>
      }
      actions={
        !isSeller && (
          <Button type="button" variant="graphite" onClick={() => navigate(`${base}/carga-directa`)} className="h-11 rounded-[14px] px-[18px] shadow-float">
            <Zap aria-hidden />
            Carga directa
          </Button>
        )
      }
    >
      <EtapaCards value={etapa} onChange={setEtapa} conteo={conteo} total={baseFiltrada.length} />

      <div className="flex flex-wrap items-center gap-2.5">
        <SearchField value={query} onChange={setQuery} placeholder="Buscar comunidad, dirección, administrador o vendedor..." />
        {!isSeller && <FilterSelect label="Vendedor" value={vendedor} onChange={setVendedor} options={vendedores} />}
      </div>

      {isLoading ? (
        <PageState variant="loading" title="Cargando presupuestos y contratos..." />
      ) : isError ? (
        <PageState variant="error" icon={FileText} title="No se pudieron cargar los registros" description="Recarga la página para intentarlo de nuevo." />
      ) : lista.length === 0 ? (
        <PageState
          icon={FileText}
          title="No se encontraron registros"
          description={registros.length === 0 ? "Los presupuestos enviados aparecerán acá." : "Prueba con otra búsqueda o cambia de etapa."}
        />
      ) : (
        <RegistrosTable registros={lista} onOpen={abrir} onNext={siguiente} soloLectura={isSeller} />
      )}
    </PageShell>
  );
};

export default Presupuestos;
