import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type ContratoDetalle = Tables<"contratos"> & {
  prospectos: {
    communityname: string;
    adminname: string;
    adminemail: string;
    buildingaddress: string | null;
    vendedor: string | null;
    buildingtype: string;
    units: number;
  } | null;
};

/** Contrato por id, con los datos del cliente para mostrarlos en la página de edición. */
export const useContrato = (id: string | undefined) =>
  useQuery({
    queryKey: ["contratos", "detalle", id],
    enabled: !!id,
    queryFn: async (): Promise<ContratoDetalle | null> => {
      const { data, error } = await supabase
        .from("contratos")
        .select("*, prospectos(communityname, adminname, adminemail, buildingaddress, vendedor, buildingtype, units)")
        .eq("id", id!)
        .maybeSingle();
      if (error) throw error;
      return data as unknown as ContratoDetalle | null;
    },
  });
