import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const EDIFICIOS_QUERY_KEY = ["gestion-edificios"];

/** Todos los edificios en gestión con sus pagos (lista de Gestión de edificios). */
export const useEdificios = () =>
  useQuery({
    queryKey: EDIFICIOS_QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gestion")
        .select("*, pagos(*)")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

export type EdificioListItem = NonNullable<ReturnType<typeof useEdificios>["data"]>[number];
