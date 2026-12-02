import { supabase } from "@/integrations/supabase/client";

export type MetodoCobroEdificio = "Inmediato" | "Emisión de Factura";

const pad = (n: number) => String(n).padStart(2, "0");

/** Misma fecha, movida al día indicado del mes (si el mes es más corto, el último día). */
const fechaConDia = (fechaPago: string, dia: number): string => {
  const [y, m] = fechaPago.split("-").map(Number);
  const ultimoDia = new Date(y, m, 0).getDate();
  return `${y}-${pad(m)}-${pad(Math.min(dia, ultimoDia))}`;
};

/**
 * Rehace los pagos pendientes de un edificio cuando cambia su método de cobro, con la
 * misma regla que `generatePagosJson` al configurar los pagos:
 *   - "Emisión de Factura": todos pasan por emitir factura (`es_inmediato = false`) y,
 *     desde el mes 2, vencen el día 1.
 *   - "Inmediato": desde el mes 2 vencen el `diaPago` elegido.
 * El mes 1 conserva su fecha (es la fecha de la primera factura). Los pagos ya pagados
 * no se tocan. Devuelve la fecha del próximo pago pendiente (para `gestion.fechapago`),
 * o null si no queda ninguno.
 */
export const reajustarPagosPendientes = async (
  gestionId: string,
  metodo: MetodoCobroEdificio,
  diaPago?: number
): Promise<string | null> => {
  const { data: pendientes, error } = await supabase
    .from("pagos")
    .select("id, mes, fecha_pago, es_inmediato")
    .eq("gestion_id", gestionId)
    .eq("pagado", false)
    .order("mes");
  if (error) throw error;
  if (!pendientes?.length) return null;

  const dia = metodo === "Emisión de Factura" ? 1 : diaPago;
  const cambios = pendientes
    .map((p) => {
      const fecha_pago = p.mes > 1 && dia ? fechaConDia(p.fecha_pago, dia) : p.fecha_pago;
      return { id: p.id, fecha_pago, cambia: fecha_pago !== p.fecha_pago || p.es_inmediato !== false };
    })
    .filter((c) => c.cambia);

  const ahora = new Date().toISOString();
  const resultados = await Promise.all(
    cambios.map((c) =>
      supabase.from("pagos").update({ fecha_pago: c.fecha_pago, es_inmediato: false, updated_at: ahora }).eq("id", c.id)
    )
  );
  const fallo = resultados.find((r) => r.error);
  if (fallo?.error) throw fallo.error;

  const primero = pendientes[0];
  return cambios.find((c) => c.id === primero.id)?.fecha_pago ?? primero.fecha_pago;
};
