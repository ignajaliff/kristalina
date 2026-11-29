import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { computeEstadoColumna } from "./estadoPago";
import type { Edificio } from "./hooks/useEdificio";
import type { PagoRecord } from "./types";

/** Pagos del edificio ordenados por mes. */
export const pagosOrdenados = (item: Pick<Edificio, "pagos">): PagoRecord[] =>
  Array.isArray(item?.pagos) ? [...item.pagos].sort((a: PagoRecord, b: PagoRecord) => a.mes - b.mes) : [];

export const formatFechaLarga = (dateString: string) => {
  try {
    return format(parseISO(dateString + 'T00:00:00'), "dd 'de' MMMM, yyyy", { locale: es });
  } catch {
    return dateString;
  }
};

/** Monto en la moneda del presupuesto del edificio (UF o pesos). */
export const formatMontoPago = (item: Pick<Edificio, "data_presupuesto">, monto: number) => {
  const moneda = (item.data_presupuesto as { datos_presupuesto?: { moneda?: string } } | null)?.datos_presupuesto?.moneda;
  if (moneda === "UF") return `${Number(monto).toFixed(2)} UF`;
  return `$${Number(monto).toLocaleString()}`;
};

/**
 * Marca un pago como pagado / no pagado y recalcula el estado resumido del edificio
 * (solo los 3 valores que admite la columna; lo detallado se calcula en la UI).
 */
export const guardarEstadoPago = async (item: Pick<Edificio, "id" | "pagos">, mes: number, pagado: boolean) => {
  const hoy = new Date();
  const updates: TablesUpdate<"pagos"> = { pagado, updated_at: hoy.toISOString() };
  if (pagado) {
    updates.fecha_pago_real = hoy.toISOString().slice(0, 10);
    updates.fecha_confirmacion = hoy.toISOString();
  } else {
    updates.fecha_pago_real = null;
    updates.fecha_confirmacion = null;
  }
  const { error } = await supabase
    .from("pagos")
    .update(updates)
    .eq("gestion_id", item.id)
    .eq("mes", mes);
  if (error) throw error;

  const updatedPagos = pagosOrdenados(item).map(p => p.mes === mes ? { ...p, pagado } : p);
  const nuevoEstado = computeEstadoColumna(updatedPagos);
  await supabase
    .from("gestion")
    .update({ estadopago: nuevoEstado, updated_at: hoy.toISOString() })
    .eq("id", item.id);
};

/** Sube la factura de un mes al storage y guarda su URL en el pago. */
export const subirFacturaPago = async (gestionId: string, mes: number, file: File) => {
  const filePath = `facturas/${gestionId}/mes-${mes}-${Date.now()}.${file.name.split('.').pop()}`;
  const { error: uploadError } = await supabase.storage.from("presupuestos-pdf").upload(filePath, file, { upsert: true });
  if (uploadError) throw uploadError;
  const { data: publicUrlData } = supabase.storage.from("presupuestos-pdf").getPublicUrl(filePath);
  const { error: updateError } = await supabase
    .from("pagos")
    .update({ factura_url: publicUrlData.publicUrl, updated_at: new Date().toISOString() })
    .eq("gestion_id", gestionId)
    .eq("mes", mes);
  if (updateError) throw updateError;
};
