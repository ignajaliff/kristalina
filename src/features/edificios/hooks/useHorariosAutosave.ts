import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { EMPTY_ACTIVIDAD, type ActividadRow } from "../types";
import type { Edificio } from "./useEdificio";

/** Columna de `gestion` donde se guarda cada tabla de horarios. */
export type ColumnaHorarios = "actividad_solucion" | "torre_enfriamiento";
export type EstadoGuardado = "idle" | "saving" | "saved" | "error";

/**
 * Tabla de horarios (Sala de bombas / Torre de enfriamiento) con guardado automático:
 * cada cambio se guarda solo, un segundo después de dejar de escribir.
 */
export const useHorariosAutosave = (item: Edificio, columna: ColumnaHorarios) => {
  const queryClient = useQueryClient();
  const guardadas = item[columna];
  const [filas, setFilas] = useState<ActividadRow[]>(
    Array.isArray(guardadas) && guardadas.length > 0 ? (guardadas as unknown as ActividadRow[]) : EMPTY_ACTIVIDAD,
  );
  const [estado, setEstado] = useState<EstadoGuardado>("idle");
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const autoGuardar = (data: ActividadRow[]) => {
    if (timeout.current) clearTimeout(timeout.current);
    setEstado("saving");
    // El temporizador no se cancela al salir de la pestaña: el último cambio se guarda igual.
    timeout.current = setTimeout(async () => {
      try {
        const { error } = await supabase
          .from("gestion")
          .update({ [columna]: data } as TablesUpdate<"gestion">)
          .eq("id", item.id);
        queryClient.invalidateQueries({ queryKey: ["edificio", item.id] });
        setEstado(error ? "error" : "saved");
      } catch (err) {
        if (import.meta.env.DEV) console.error(`Auto-save ${columna} error:`, err);
        setEstado("error");
      }
    }, 1000);
  };

  const actualizar = (index: number, field: keyof ActividadRow, value: string) => {
    const updated = [...filas];
    updated[index] = { ...updated[index], [field]: value };
    setFilas(updated);
    autoGuardar(updated);
  };

  return { filas, estado, actualizar };
};
