import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface PresupuestoVendedor {
  id: string;
  created_at: string;
  prospectos: { communityname: string; adminname: string } | null;
}

export interface SellerDashboardData {
  /** Prospectos del vendedor en primer o segundo contacto. */
  clientes: number;
  enviados: PresupuestoVendedor[];
  aceptados: PresupuestoVendedor[];
}

const presupuestosDe = async (vendedorId: string, estado: "Enviado" | "Aceptado") => {
  const { data, error } = await supabase
    .from("presupuestos")
    .select("id, created_at, prospectos!inner(communityname, adminname, vendedor_id)")
    .eq("estado", estado)
    .eq("prospectos.vendedor_id", vendedorId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown) as PresupuestoVendedor[];
};

/** Actividad de ventas del vendedor: sus prospectos en seguimiento y sus presupuestos enviados y aceptados. */
export const useSellerDashboard = (vendedorId: string | undefined) =>
  useQuery({
    queryKey: ["dashboard", "vendedor", vendedorId],
    enabled: !!vendedorId,
    queryFn: async (): Promise<SellerDashboardData> => {
      const [clientes, enviados, aceptados] = await Promise.all([
        supabase
          .from("prospectos")
          .select("id", { count: "exact", head: true })
          .in("estado_contacto", ["Primer Contacto", "Segundo Contacto"])
          .eq("vendedor_id", vendedorId!),
        presupuestosDe(vendedorId!, "Enviado"),
        presupuestosDe(vendedorId!, "Aceptado"),
      ]);
      if (clientes.error) throw clientes.error;
      return { clientes: clientes.count ?? 0, enviados, aceptados };
    },
  });
