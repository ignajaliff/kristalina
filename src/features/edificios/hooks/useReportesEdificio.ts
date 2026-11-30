import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Reportes del edificio, del más nuevo al más viejo. */
export const useReportesEdificio = (gestionId: string) =>
  useQuery({
    queryKey: ["reportes", gestionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reportes")
        .select("*")
        .eq("gestion_id", gestionId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export type ReporteRow = NonNullable<ReturnType<typeof useReportesEdificio>["data"]>[number];

/** Campos del JSON `datos_reporte` que usa la lista. */
export interface DatosReporte {
  efectividad?: string;
  condicion_general?: string;
  revisado_por?: string;
  requiere_mantenimiento?: boolean;
  pdf_url?: string;
  /** Solo en reportes viejos: las imágenes se guardaban sueltas. */
  imagenes?: string[];
}

export const datosDeReporte = (reporte: ReporteRow): DatosReporte => (reporte.datos_reporte as DatosReporte | null) ?? {};
