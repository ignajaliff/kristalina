import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { computeEstado } from "../estado";
import type { GestionItem, PagoRecord } from "../types";

/** Clave de la lista de Gestión de pagos. Las de detalle cuelgan de ella para invalidarse juntas. */
export const GESTION_QUERY_KEY = ["gestion-all"] as const;

/** Todos los edificios en gestión con sus pagos (la consulta de la lista, movida tal cual desde GestionPagos.tsx). */
export const useGestionLista = () =>
  useQuery({
    queryKey: GESTION_QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gestion")
        .select("*, pagos(*)")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return (data as unknown) as GestionItem[];
    },
  });

/** Un edificio en gestión con sus pagos (mismas columnas que la lista). */
export const useGestionPagos = (id: string | undefined) =>
  useQuery({
    queryKey: [...GESTION_QUERY_KEY, id],
    enabled: !!id,
    queryFn: async (): Promise<GestionItem | null> => {
      const { data, error } = await supabase.from("gestion").select("*, pagos(*)").eq("id", id!).maybeSingle();
      if (error) throw error;
      return (data as unknown) as GestionItem | null;
    },
  });

/** Pago de un mes dentro de la gestión y su estado calculado (igual que en la lista). */
export const pagoDelMes = (item: GestionItem, mes: number): { pago: PagoRecord | null; estadoDisplay: string } => {
  const pago = (Array.isArray(item.pagos) ? item.pagos : []).find((p) => p.mes === mes) ?? null;
  return { pago, estadoDisplay: pago ? computeEstado(pago, item.metodo_cobro) : "Sin pago" };
};
