import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { generatePagosJson, type ConfiguracionPagos } from "../pagos";

export const INSTALACION_COMPLETADA = "Instalacion completada y verificada";

export interface EstadosContratoForm {
  estado_contrato: string;
  estado_equipos: string;
  fecha_contrato_firmado: string;
  fecha_instalacion_equipos: string;
}

interface ContratoBase {
  id: string;
  prospecto_id?: string;
}

const actualizarContrato = async (contratoId: string, form: EstadosContratoForm) => {
  const { error } = await supabase
    .from("contratos")
    .update({
      estado_contrato: form.estado_contrato,
      estado_equipos: form.estado_equipos,
      fecha_contrato_firmado: form.fecha_contrato_firmado || null,
      fecha_instalacion_equipos: form.fecha_instalacion_equipos || null,
    })
    .eq("id", contratoId);
  if (error) throw error;
};

/**
 * Pasa el cliente a Gestión: crea el registro en `gestion` con todos los pagos y borra
 * el contrato, el presupuesto y el prospecto. Lógica movida tal cual desde el diálogo
 * "Modificar estados".
 */
const migrateToGestion = async (contratoData: ContratoBase, form: EstadosContratoForm, paymentConfig: ConfiguracionPagos) => {
  const prospectoId = contratoData.prospecto_id;
  if (!prospectoId) throw new Error("No se encontró prospecto_id");

  const { data: prospecto, error: pErr } = await supabase
    .from("prospectos").select("*").eq("id", prospectoId).single();
  if (pErr) throw pErr;

  const { data: presupuestos, error: prErr } = await supabase
    .from("presupuestos").select("*").eq("prospecto_id", prospectoId);
  if (prErr) throw prErr;
  const presupuesto = presupuestos?.[0];

  const { data: contratoFull, error: cErr } = await supabase
    .from("contratos").select("*").eq("id", contratoData.id).single();
  if (cErr) throw cErr;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- JSON heredado sin tipo
  const datosPresupuesto = (presupuesto?.datos_presupuesto as any) || {};
  const totalDeptos = datosPresupuesto.presupuesto_total_deptos || 0;
  const descuentoPct = datosPresupuesto.descuento_porcentaje || 0;
  const montoRenting = totalDeptos - (totalDeptos * descuentoPct) / 100;

  const duracionMeses = datosPresupuesto.anos_contrato
    ? parseInt(datosPresupuesto.anos_contrato) * 12
    : 60;

  const pagosJson = generatePagosJson(
    paymentConfig.fechaPrimeraFactura,
    paymentConfig.metodoCobro,
    montoRenting,
    duracionMeses,
    paymentConfig.diaPago
  );

  const primeraFechaPago = pagosJson[0]?.fecha_pago || paymentConfig.fechaPrimeraFactura;

  const dataPresupuestoJson = presupuesto
    ? { datos_presupuesto: presupuesto.datos_presupuesto }
    : null;
  const dataContratoJson = {
    datos_contrato: contratoFull.datos_contrato,
    doc_contrato: contratoFull.doc_contrato,
    fecha_contrato_firmado: form.fecha_contrato_firmado || contratoFull.fecha_contrato_firmado,
    fecha_instalacion_equipos: form.fecha_instalacion_equipos || contratoFull.fecha_instalacion_equipos,
  };

  const { data: nuevaGestion, error: gErr } = await supabase
    .from("gestion")
    .insert({
      // Datos del cliente desglosados en columnas (para filtrar/consultar/JOIN)
      communityname: prospecto.communityname,
      adminname: prospecto.adminname,
      adminemail: prospecto.adminemail,
      managementcompany: prospecto.managementcompany,
      buildingaddress: prospecto.buildingaddress,
      comuna: prospecto.comuna,
      region: prospecto.region,
      buildingtype: prospecto.buildingtype,
      units: prospecto.units,
      nombre_portero: prospecto.nombre_portero,
      notas: prospecto.notas,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- JSON heredado sin tipo
      additional_at: (prospecto.additional_at ?? []) as any,
      data_presupuesto: dataPresupuestoJson,
      data_contrato: dataContratoJson,
      mesrenting: 1,
      fechapago: primeraFechaPago,
      estadopago: "En fecha/No pagado",
      vendedor_id: prospecto.vendedor_id,
      metodo_cobro: paymentConfig.metodoCobro,
      monto_renting: montoRenting,
    })
    .select("id")
    .single();
  if (gErr) throw gErr;

  // Crear los registros de pago en la tabla `pagos` (fuente de verdad)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- forma variable según método de cobro
  const pagosRows = pagosJson.map((p: any) => ({
    gestion_id: nuevaGestion.id,
    mes: p.mes,
    fecha_pago: p.fecha_pago,
    monto: p.monto,
    pagado: p.pagado ?? false,
    fecha_pago_real: p.fecha_pago_real ?? null,
    factura_url: p.factura_url ?? null,
    fecha_emision: p.fecha_emision ?? null,
    fecha_confirmacion: p.fecha_confirmacion ?? null,
    es_inmediato: p.es_inmediato ?? false,
  }));
  const { error: pagosErr } = await supabase.from("pagos").insert(pagosRows);
  if (pagosErr) throw pagosErr;

  await supabase.from("contratos").delete().eq("id", contratoData.id);
  if (presupuesto) {
    await supabase.from("presupuestos").delete().eq("prospecto_id", prospectoId);
  }
  await supabase.from("prospectos").delete().eq("id", prospectoId);
};

/**
 * Guardado de "Modificar estados". Sin `pagos` solo actualiza el contrato; con `pagos`
 * (instalación recién completada) además migra el cliente a Gestión de edificios.
 */
export const useModificarContrato = (onCompletado: () => void) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ contrato, form, pagos }: { contrato: ContratoBase; form: EstadosContratoForm; pagos?: ConfiguracionPagos }) => {
      await actualizarContrato(contrato.id, form);
      if (pagos) await migrateToGestion(contrato, form, pagos);
    },
    onSuccess: (_data, { pagos }) => {
      queryClient.invalidateQueries({ queryKey: ["contratos"] });
      toast(
        pagos
          ? { title: "Migrado a Gestión", description: "El cliente ha sido trasladado a Gestión de Edificios con todos los pagos generados." }
          : { title: "Actualizado", description: "El contrato ha sido actualizado correctamente." }
      );
      onCompletado();
    },
    onError: (error, { pagos }) => {
      if (import.meta.env.DEV) console.error("Error al modificar el contrato:", error);
      toast({
        title: "Error",
        description: pagos ? "Error al migrar a gestión." : "Error al actualizar el contrato.",
        variant: "destructive",
      });
    },
  });
};
