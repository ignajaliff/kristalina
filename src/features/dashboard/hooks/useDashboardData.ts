import { useQuery } from "@tanstack/react-query";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import type { GestionItem } from "@/features/pagos/types";

export const DASHBOARD_KEYS = {
  gestion: ["dashboard", "gestion"] as const,
  comercial: ["dashboard", "comercial"] as const,
  actividad: ["dashboard", "actividad"] as const,
};

/** Edificios en gestión de Kristalina K-1 con sus pagos (misma consulta que Gestión de pagos). */
export const useGestionDashboard = (enabled = true) =>
  useQuery({
    queryKey: DASHBOARD_KEYS.gestion,
    enabled,
    queryFn: async (): Promise<GestionItem[]> => {
      const { data, error } = await supabase.from("gestion").select("*, pagos(*)");
      if (error) throw error;
      return (data as unknown) as GestionItem[];
    },
  });

export interface ComercialResumen {
  /** Prospectos en primer o segundo contacto ingresados este mes. */
  nuevosClientes: number;
  /** Presupuestos en estado "Enviado". */
  presupuestosEnviados: number;
  /** De los enviados, los que llevan más de 15 días sin respuesta. */
  presupuestosSinRespuesta: number;
  /** Presupuestos en estado "Aceptado". */
  presupuestosAceptados: number;
}

export const COMERCIAL_VACIO: ComercialResumen = { nuevosClientes: 0, presupuestosEnviados: 0, presupuestosSinRespuesta: 0, presupuestosAceptados: 0 };

const DIAS_SIN_RESPUESTA = 15;

/** Indicadores comerciales de K-1 (mismas definiciones que el dashboard anterior). */
export const useComercialDashboard = (enabled = true) =>
  useQuery({
    queryKey: DASHBOARD_KEYS.comercial,
    enabled,
    queryFn: async (): Promise<ComercialResumen> => {
      const ahora = new Date();
      const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
      const finMes = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0);

      const [nuevos, presupuestos] = await Promise.all([
        supabase
          .from("prospectos")
          .select("id", { count: "exact", head: true })
          .in("estado_contacto", ["Primer Contacto", "Segundo Contacto"])
          .gte("created_at", inicioMes.toISOString())
          .lte("created_at", finMes.toISOString()),
        supabase.from("presupuestos").select("estado, created_at"),
      ]);
      if (nuevos.error) throw nuevos.error;
      if (presupuestos.error) throw presupuestos.error;

      const enviados = (presupuestos.data ?? []).filter((p) => p.estado === "Enviado");
      return {
        nuevosClientes: nuevos.count ?? 0,
        presupuestosEnviados: enviados.length,
        presupuestosSinRespuesta: enviados.filter((p) => differenceInCalendarDays(ahora, parseISO(p.created_at)) > DIAS_SIN_RESPUESTA).length,
        presupuestosAceptados: (presupuestos.data ?? []).filter((p) => p.estado === "Aceptado").length,
      };
    },
  });

export type ActividadTono = "primary" | "success" | "muted";
export type ActividadIcono = "prospecto" | "enviado" | "aceptado" | "pago" | "registro";

export interface Actividad {
  id: string;
  titulo: string;
  detalle: string;
  timestamp: string;
  tono: ActividadTono;
  icono: ActividadIcono;
}

/** Últimos movimientos de prospectos, presupuestos y gestión, por fecha de creación o actualización. */
export const useActividadReciente = (enabled = true) =>
  useQuery({
    queryKey: DASHBOARD_KEYS.actividad,
    enabled,
    queryFn: async (): Promise<Actividad[]> => {
      const [prospectos, presupuestos, gestion] = await Promise.all([
        supabase.from("prospectos").select("id, communityname, created_at").order("created_at", { ascending: false }).limit(5),
        supabase.from("presupuestos").select("id, estado, created_at, prospectos(communityname)").order("created_at", { ascending: false }).limit(5),
        supabase.from("gestion").select("id, communityname, estadopago, created_at, updated_at").order("updated_at", { ascending: false }).limit(5),
      ]);
      if (prospectos.error) throw prospectos.error;
      if (presupuestos.error) throw presupuestos.error;
      if (gestion.error) throw gestion.error;

      const actividades: Actividad[] = [
        ...(prospectos.data ?? []).map((p) => ({
          id: `prospecto-${p.id}`,
          titulo: "Nuevo prospecto",
          detalle: p.communityname,
          timestamp: p.created_at,
          tono: "primary" as const,
          icono: "prospecto" as const,
        })),
        ...(presupuestos.data ?? []).map((p) => {
          const aceptado = p.estado === "Aceptado";
          const prospecto = p.prospectos as { communityname?: string } | null;
          return {
            id: `presupuesto-${p.id}`,
            titulo: aceptado ? "Presupuesto aceptado" : "Presupuesto enviado",
            detalle: prospecto?.communityname || "Sin nombre",
            timestamp: p.created_at,
            tono: aceptado ? ("success" as const) : ("primary" as const),
            icono: aceptado ? ("aceptado" as const) : ("enviado" as const),
          };
        }),
        ...(gestion.data ?? []).map((g) => {
          const pagado = g.estadopago === "Mes pagado";
          return {
            id: `gestion-${g.id}`,
            titulo: pagado ? "Pago confirmado" : "Registro actualizado",
            detalle: g.communityname || "Sin nombre",
            timestamp: g.updated_at || g.created_at,
            tono: pagado ? ("success" as const) : ("muted" as const),
            icono: pagado ? ("pago" as const) : ("registro" as const),
          };
        }),
      ];

      return actividades.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 6);
    },
  });
