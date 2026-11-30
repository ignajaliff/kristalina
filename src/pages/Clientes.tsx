import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Info, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import ProspectosFilters from "@/features/prospectos/components/ProspectosFilters";
import ProspectosTable from "@/features/prospectos/components/ProspectosTable";
import { useActualizarProspecto, useProspectosPendientes } from "@/features/prospectos/hooks/useProspectos";
import { FILTROS_VACIOS, type FiltrosProspectos } from "@/features/prospectos/filtros";
import { useProspectosScope } from "@/features/prospectos/hooks/useProspectosScope";
import { ESTADOS_PROSPECTO, camposProspectoFaltantes, enPeriodo, siguientePaso, type Prospecto } from "@/features/prospectos/types";

/** Prospectos: clientes en etapa de contacto, sin presupuesto ni contrato todavía. Sirve a admin y vendedor. */
const Clientes = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { base, isSeller, vendedorId } = useProspectosScope();
  const { data: prospectos = [], isLoading, isError } = useProspectosPendientes(vendedorId);
  const actualizar = useActualizarProspecto();
  const [filtros, setFiltros] = useState<FiltrosProspectos>(FILTROS_VACIOS);

  // Búsqueda, tipo e ingreso definen la base; el estado se filtra aparte para poder contar cada píldora.
  const { filtrados, conteos } = useMemo(() => {
    const q = filtros.query.trim().toLowerCase();
    const baseFiltrada = prospectos.filter((p) => {
      if (filtros.tipo && p.buildingtype !== filtros.tipo) return false;
      if (!enPeriodo(p.created_at, filtros.periodo || undefined)) return false;
      if (!q) return true;
      return [p.communityname, p.adminname, p.adminemail, p.buildingaddress, p.comuna, p.vendedor].some((v) => v?.toLowerCase().includes(q));
    });
    const conteos: Record<string, number> = { "": baseFiltrada.length };
    ESTADOS_PROSPECTO.forEach((e) => {
      conteos[e] = baseFiltrada.filter((p) => p.estado_contacto === e).length;
    });
    return {
      filtrados: filtros.estado ? baseFiltrada.filter((p) => p.estado_contacto === filtros.estado) : baseFiltrada,
      conteos,
    };
  }, [prospectos, filtros]);

  const abrir = (p: Prospecto) => navigate(`${base}/${p.id}`);

  const avanzar = (p: Prospecto) => {
    const faltantes = camposProspectoFaltantes(p);
    if (faltantes.length > 0) {
      toast({ title: "Faltan datos del prospecto", description: `Completa: ${faltantes.join(", ")}.`, variant: "destructive" });
      abrir(p);
      return;
    }
    const paso = siguientePaso(p.estado_contacto);
    if (!paso) return;
    if (paso.estado === "Presupuesto Enviado") {
      navigate(`${base}/${p.id}/presupuesto`);
      return;
    }
    actualizar.mutate(
      { id: p.id, cambios: { estado_contacto: paso.estado } },
      {
        onSuccess: () => toast({ title: "Primer contacto confirmado", description: `${p.communityname} pasó a segundo contacto.` }),
        onError: () => toast({ title: "Error", description: "No se pudo actualizar el estado.", variant: "destructive" }),
      }
    );
  };

  return (
    <PageShell title={isSeller ? "Mis prospectos" : "Prospectos"} description="Seguimiento de clientes en etapa de contacto" mobileTitle="Prospectos">
      <div className="flex items-start gap-3 rounded-[18px] bg-accent px-4 py-3.5 shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.18)]">
        <Info className="mt-px h-[17px] w-[17px] shrink-0 text-primary" strokeWidth={1.75} />
        <p className="text-pretty text-sm leading-5 text-foreground">
          Estos prospectos todavía <span className="font-medium">no tienen un presupuesto ni un contrato enviado</span>. Abre un registro para
          editarlo, confirmar el primer contacto o enviarle el presupuesto.
        </p>
      </div>

      <ProspectosFilters filtros={filtros} onChange={setFiltros} conteos={conteos} />

      {isLoading ? (
        <PageState variant="loading" title="Cargando prospectos..." />
      ) : isError ? (
        <PageState variant="error" icon={AlertCircle} title="No se pudieron cargar los prospectos" description="Recarga la página para volver a intentarlo." />
      ) : filtrados.length === 0 ? (
        <PageState
          icon={Search}
          title="No se encontraron prospectos"
          description={prospectos.length === 0 ? "Los nuevos prospectos aparecerán acá." : "Prueba con otra búsqueda o ajusta los filtros."}
        />
      ) : (
        <ProspectosTable
          prospectos={filtrados}
          onOpen={abrir}
          onAdvance={avanzar}
          advancingId={actualizar.isPending ? actualizar.variables?.id : undefined}
        />
      )}
    </PageShell>
  );
};

export default Clientes;
