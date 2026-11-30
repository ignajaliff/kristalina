import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { presupuestoAQuote } from "../quote";
import type { Registro } from "../registro";

type ContratoConProspecto = Tables<"contratos"> & { prospectos?: unknown };

const soloContrato = ({ prospectos: _prospectos, ...contrato }: ContratoConProspecto): Tables<"contratos"> => contrato;

/** Contrato sin presupuesto (datos antiguos): se muestra igual, con los datos del cliente. */
const registroDeContrato = (contrato: ContratoConProspecto): Registro => ({
  id: contrato.id,
  quote: {
    ...presupuestoAQuote({
      id: contrato.id,
      estado: "Aceptado",
      created_at: contrato.created_at,
      prospectos: contrato.prospectos,
      // El contrato guarda una copia de los datos del presupuesto aceptado.
      datos_presupuesto: (contrato.datos_contrato as { datos_presupuesto?: unknown } | null)?.datos_presupuesto ?? null,
    }),
    presupuesto_id: undefined,
  },
  contrato: soloContrato(contrato),
  tienePresupuesto: false,
});

/** Rutas y alcance según el rol de la URL: el vendedor solo ve sus registros. */
export const usePresupuestosScope = () => {
  const { pathname } = useLocation();
  const { userProfile } = useAuth();
  const isSeller = pathname.startsWith("/seller");
  return {
    isSeller,
    base: isSeller ? "/seller/presupuestos" : "/admin/presupuestos",
    vendedorId: isSeller ? userProfile?.id : undefined,
    vendedorNombre: userProfile?.nombre,
  };
};

/**
 * Lista del CRM: todos los presupuestos con su contrato (unidos por prospecto).
 * Son las mismas dos consultas que usaban "Presupuestos enviados" y "Gestión de contratos".
 */
export const useRegistros = ({ isSeller, vendedorId }: { isSeller: boolean; vendedorId?: string }) =>
  useQuery({
    queryKey: ["presupuestos", "registros", isSeller ? vendedorId : "todos"],
    enabled: !isSeller || !!vendedorId,
    queryFn: async (): Promise<Registro[]> => {
      let presupuestosQuery = supabase
        .from("presupuestos")
        .select(isSeller ? "*, prospectos!inner(*)" : "*, prospectos(*)")
        .order("created_at", { ascending: false });
      let contratosQuery = supabase
        .from("contratos")
        .select(isSeller ? "*, prospectos!inner(*)" : "*, prospectos(*)")
        .order("created_at", { ascending: false });
      if (isSeller) {
        presupuestosQuery = presupuestosQuery.eq("prospectos.vendedor_id", vendedorId!);
        contratosQuery = contratosQuery.eq("prospectos.vendedor_id", vendedorId!);
      }

      const [presupuestos, contratos] = await Promise.all([presupuestosQuery, contratosQuery]);
      if (presupuestos.error) throw presupuestos.error;
      if (contratos.error) throw contratos.error;

      // El contrato más reciente de cada prospecto (vienen ordenados de más nuevo a más viejo).
      const porProspecto = new Map<string, ContratoConProspecto>();
      for (const contrato of (contratos.data ?? []) as unknown as ContratoConProspecto[]) {
        if (!porProspecto.has(contrato.prospecto_id)) porProspecto.set(contrato.prospecto_id, contrato);
      }

      const usados = new Set<string>();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- fila con join, sin tipo generado
      const registros: Registro[] = ((presupuestos.data ?? []) as any[]).map((item) => {
        const contrato = porProspecto.get(item.prospecto_id);
        if (contrato) usados.add(contrato.prospecto_id);
        return { id: item.id, quote: presupuestoAQuote(item), contrato: contrato ? soloContrato(contrato) : null, tienePresupuesto: true };
      });
      const sinPresupuesto = [...porProspecto.values()].filter((c) => !usados.has(c.prospecto_id)).map(registroDeContrato);
      return [...registros, ...sinPresupuesto];
    },
  });

/**
 * Un registro por id. El id es el del presupuesto; si no existe, se prueba como id de
 * contrato (enlaces viejos de "Modificar estados" y contratos sin presupuesto).
 */
export const useRegistro = (id: string | undefined) => {
  const { isSeller, vendedorId } = usePresupuestosScope();
  const query = useQuery({
    queryKey: ["presupuestos", "registro", id],
    enabled: !!id,
    queryFn: async (): Promise<Registro | null> => {
      const { data: presupuesto, error } = await supabase.from("presupuestos").select("*, prospectos(*)").eq("id", id!).maybeSingle();
      if (error) throw error;

      if (presupuesto) {
        const { data: contratos, error: cErr } = await supabase
          .from("contratos")
          .select("*")
          .eq("prospecto_id", presupuesto.prospecto_id)
          .order("created_at", { ascending: false })
          .limit(1);
        if (cErr) throw cErr;
        return { id: presupuesto.id, quote: presupuestoAQuote(presupuesto), contrato: contratos?.[0] ?? null, tienePresupuesto: true };
      }

      const { data: contrato, error: contratoError } = await supabase.from("contratos").select("*, prospectos(*)").eq("id", id!).maybeSingle();
      if (contratoError) throw contratoError;
      if (!contrato) return null;

      const { data: delProspecto, error: pErr } = await supabase
        .from("presupuestos")
        .select("*, prospectos(*)")
        .eq("prospecto_id", contrato.prospecto_id)
        .order("created_at", { ascending: false })
        .limit(1);
      if (pErr) throw pErr;
      const suPresupuesto = delProspecto?.[0];
      if (suPresupuesto) {
        return { id: suPresupuesto.id, quote: presupuestoAQuote(suPresupuesto), contrato: soloContrato(contrato as ContratoConProspecto), tienePresupuesto: true };
      }
      return registroDeContrato(contrato as ContratoConProspecto);
    },
  });

  // El vendedor solo puede abrir sus propios registros (misma regla que su lista).
  const ajeno = isSeller && !!query.data && query.data.quote.vendedor_id !== vendedorId;
  return { registro: ajeno ? null : query.data ?? null, isLoading: query.isLoading, isError: query.isError };
};
