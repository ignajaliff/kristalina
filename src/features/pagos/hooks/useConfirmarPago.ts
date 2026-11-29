import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { GESTION_QUERY_KEY } from "./useGestionPagos";
import type { GestionItem, PagoRecord } from "../types";

// URL heredada de n8n (modo test). Ver deuda técnica en CLAUDE.md.
const WEBHOOK_URL = "https://n8n-n8n.qqtfab.easypanel.host/webhook-test/8cdde499-cc85-4d5a-b5b4-c40545844fdc";

export interface ConfirmarPagoParams {
  item: GestionItem;
  mes: number;
  pago: PagoRecord | null;
  estadoDisplay: string;
  facturaFile: File | null;
}

/** La factura ya fue emitida/cargada: no se pide archivo, solo se reconfirma el pago. */
export const yaExisteFactura = (estadoDisplay: string, pago: PagoRecord | null) =>
  estadoDisplay === "Factura Emitida" || !!pago?.factura_url;

/**
 * Confirma el pago de un mes: sube la factura si hace falta, marca el pago,
 * recalcula el resumen de la gestión y avisa al webhook de n8n.
 * Lógica movida tal cual desde GestionPagos.tsx.
 */
export const useConfirmarPago = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ item, mes, pago, estadoDisplay, facturaFile }: ConfirmarPagoParams) => {
      const existeFactura = yaExisteFactura(estadoDisplay, pago);

      // 1. Si hay que subir una factura nueva (caso sin factura previa), se sube.
      let facturaUrl = pago?.factura_url ?? null;
      if (!existeFactura && facturaFile) {
        const ext = facturaFile.name.split(".").pop();
        const filePath = `facturas/${item.id}/mes-${mes}-${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("presupuestos-pdf")
          .upload(filePath, facturaFile, { upsert: true, contentType: facturaFile.type });
        if (uploadError) throw uploadError;
        const { data: publicUrlData } = supabase.storage.from("presupuestos-pdf").getPublicUrl(filePath);
        facturaUrl = publicUrlData.publicUrl;
      }

      const hoy = format(new Date(), "yyyy-MM-dd");

      // 2. Marcar el pago (fila individual en la tabla `pagos`)
      const pagoUpdate: { pagado: boolean; fecha_pago_real: string; fecha_confirmacion: string; updated_at: string; factura_url?: string } = {
        pagado: true,
        fecha_pago_real: hoy,
        fecha_confirmacion: hoy,
        updated_at: new Date().toISOString(),
      };
      if (facturaUrl) pagoUpdate.factura_url = facturaUrl;
      const { error: pagoError } = await supabase
        .from("pagos")
        .update(pagoUpdate)
        .eq("gestion_id", item.id)
        .eq("mes", mes);
      if (pagoError) throw pagoError;

      // 3. Recalcular el resumen de la gestión (estado y próxima fecha de pago)
      const pagos: PagoRecord[] = Array.isArray(item.pagos)
        ? [...item.pagos].sort((a, b) => a.mes - b.mes)
        : [];
      const nextPending = pagos.find(p => p.mes !== mes && !p.pagado);

      const { error } = await supabase
        .from("gestion")
        .update({
          estadopago: nextPending ? "No en fecha" : "Mes pagado",
          fechapago: nextPending ? nextPending.fecha_pago : item.fechapago,
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id);

      if (error) throw error;

      fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        mode: "no-cors",
        body: JSON.stringify({
          id: item.id,
          cliente: {
            communityname: item.communityname,
            adminname: item.adminname,
            adminemail: item.adminemail,
            buildingaddress: item.buildingaddress,
            comuna: item.comuna,
            region: item.region,
            buildingtype: item.buildingtype,
            units: item.units,
            additional_at: item.additional_at,
          },
          mes_pagado: mes,
          action: "payment_confirmed",
          timestamp: new Date().toISOString(),
        }),
      }).catch((e) => {
        if (import.meta.env.DEV) console.error(e);
      });
    },
    onSuccess: (_data, { mes }) => {
      toast({
        title: "Pago confirmado",
        description: `Mes ${mes} marcado como pagado y factura cargada.`,
      });
      queryClient.invalidateQueries({ queryKey: GESTION_QUERY_KEY });
    },
    onError: (error) => {
      if (import.meta.env.DEV) console.error(error);
      toast({
        title: "Error",
        description: "No se pudo confirmar el pago.",
        variant: "destructive",
      });
    },
  });
};
