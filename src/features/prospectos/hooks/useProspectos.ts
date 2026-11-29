import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { ESTADOS_PROSPECTO, type Prospecto } from "../types";

/**
 * Prospectos que todavía no tienen presupuesto (primer o segundo contacto).
 * `vendedorId`: undefined = todos (admin); string = solo los de ese vendedor; null = esperar al perfil.
 */
export const useProspectosPendientes = (vendedorId?: string | null) =>
  useQuery({
    queryKey: ["prospectos", "pendientes", vendedorId ?? "todos"],
    enabled: vendedorId !== null,
    queryFn: async (): Promise<Prospecto[]> => {
      let query = supabase
        .from("prospectos")
        .select("*")
        .in("estado_contacto", [...ESTADOS_PROSPECTO]);
      if (vendedorId) query = query.eq("vendedor_id", vendedorId);
      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

export const useProspecto = (id: string | undefined) =>
  useQuery({
    queryKey: ["prospectos", "detalle", id],
    enabled: !!id,
    queryFn: async (): Promise<Prospecto | null> => {
      const { data, error } = await supabase.from("prospectos").select("*").eq("id", id!).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const useActualizarProspecto = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, cambios }: { id: string; cambios: TablesUpdate<"prospectos"> }) => {
      const { error } = await supabase.from("prospectos").update(cambios).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["prospectos"] }),
  });
};
