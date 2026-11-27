import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Vendedor = { id: string; nombre: string };

/** Usuarios del sistema a los que se les puede asignar un cliente. */
export function useVendedores() {
  return useQuery({
    queryKey: ["contratos", "vendedores"],
    queryFn: async (): Promise<Vendedor[]> => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("id, nombre")
        .order("nombre", { ascending: true });

      if (error) throw error;
      return data;
    },
  });
}
