import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import type { Quote } from "@/utils/quoteStorage";
import { presupuestoAQuote } from "../quote";

/** Un presupuesto con los datos de su prospecto, por id del presupuesto. */
export const usePresupuesto = (id: string | undefined) =>
  useQuery({
    queryKey: ["presupuestos", "detalle", id],
    enabled: !!id,
    queryFn: async (): Promise<Quote | null> => {
      const { data, error } = await supabase
        .from("presupuestos")
        .select("*, prospectos(*)")
        .eq("id", id!)
        .maybeSingle();
      if (error) throw error;
      return data ? presupuestoAQuote(data) : null;
    },
  });

/**
 * Presupuesto para las páginas de detalle/aceptación. En `/seller` solo devuelve
 * los presupuestos del vendedor en sesión (misma regla que su lista).
 */
export const usePresupuestoVisible = (id: string | undefined) => {
  const { pathname } = useLocation();
  const { userProfile } = useAuth();
  const { data, isLoading } = usePresupuesto(id);
  const ajeno = pathname.startsWith("/seller") && !!data && data.vendedor_id !== userProfile?.id;
  return { quote: ajeno ? null : data ?? null, isLoading };
};
