import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Edificio (fila de `gestion`) con su vendedor y sus pagos. Misma query que usa el detalle. */
export const useEdificio = (id: string | undefined) =>
  useQuery({
    queryKey: ['edificio', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('gestion')
        .select('*, user_roles(nombre), pagos(*)')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

/** Edificio tal como lo devuelve la query (gestion + vendedor + pagos). */
export type Edificio = NonNullable<ReturnType<typeof useEdificio>["data"]>;
