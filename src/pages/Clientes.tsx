import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Info, Loader2, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import PageShell from "@/components/layout/PageShell";
import SearchAndFilter from "@/components/SearchAndFilter";
import ProspectosTable from "@/features/prospectos/components/ProspectosTable";
import { useActualizarProspecto, useProspectosPendientes } from "@/features/prospectos/hooks/useProspectos";
import { useProspectosScope } from "@/features/prospectos/hooks/useProspectosScope";
import {
  ESTADO_LABEL,
  ESTADOS_PROSPECTO,
  PERIODOS,
  TIPOS_EDIFICIO,
  camposProspectoFaltantes,
  enPeriodo,
  siguientePaso,
  type Prospecto,
} from "@/features/prospectos/types";

const filterOptions = [
  { label: "Estado", key: "estado_contacto", options: ESTADOS_PROSPECTO.map((e) => ({ value: e, label: ESTADO_LABEL[e] })) },
  { label: "Tipo", key: "buildingtype", options: TIPOS_EDIFICIO },
  { label: "Ingreso", key: "periodo", options: PERIODOS },
];

/** Prospectos: clientes en etapa de contacto, sin presupuesto ni contrato todavía. Sirve a admin y vendedor. */
const Clientes = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { base, isSeller, vendedorId } = useProspectosScope();
  const { data: prospectos = [], isLoading, isError } = useProspectosPendientes(vendedorId);
  const actualizar = useActualizarProspecto();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});

  const filtrados = useMemo(() => {
    const q = query.trim().toLowerCase();
    return prospectos.filter((p) => {
      if (filters.estado_contacto && p.estado_contacto !== filters.estado_contacto) return false;
      if (filters.buildingtype && p.buildingtype !== filters.buildingtype) return false;
      if (!enPeriodo(p.created_at, filters.periodo)) return false;
      if (!q) return true;
      return [p.communityname, p.adminname, p.adminemail, p.buildingaddress, p.comuna, p.vendedor]
        .some((v) => v?.toLowerCase().includes(q));
    });
  }, [prospectos, query, filters]);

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
    <PageShell title={isSeller ? "Mis prospectos" : "Prospectos"} description="Seguimiento de clientes en etapa de contacto">
      <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-accent px-4 py-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-sm text-foreground">
          Estos prospectos todavía <span className="font-medium">no tienen un presupuesto ni un contrato enviado</span>.
          Abre un registro para editarlo, confirmar el primer contacto o enviarle el presupuesto.
        </p>
      </div>

      <SearchAndFilter
        onSearch={setQuery}
        onFilter={setFilters}
        filterOptions={filterOptions}
        searchPlaceholder="Buscar por comunidad, administrador, email, dirección o vendedor..."
      />

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Cargando prospectos...
        </div>
      ) : isError ? (
        <p className="py-20 text-center text-sm text-destructive">No se pudieron cargar los prospectos. Recarga la página.</p>
      ) : filtrados.length === 0 ? (
        <div className="rounded-xl border py-20 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <Users className="h-5 w-5 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-foreground">No se encontraron prospectos</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {prospectos.length === 0 ? "Los nuevos prospectos aparecerán acá." : "Prueba con otra búsqueda o ajusta los filtros."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {filtrados.length === prospectos.length
              ? `${prospectos.length} prospecto${prospectos.length === 1 ? "" : "s"}`
              : `${filtrados.length} de ${prospectos.length} prospectos`}
          </p>
          <ProspectosTable
            prospectos={filtrados}
            onOpen={abrir}
            onAdvance={avanzar}
            advancingId={actualizar.isPending ? actualizar.variables?.id : undefined}
          />
        </div>
      )}
    </PageShell>
  );
};

export default Clientes;
