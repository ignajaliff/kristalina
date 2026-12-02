import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { EDIFICIOS_QUERY_KEY } from "./useEdificios";
import { GESTION_QUERY_KEY } from "@/features/pagos/hooks/useGestionPagos";
import { reajustarPagosPendientes, type MetodoCobroEdificio } from "../cambioMetodoCobro";
import { dataContratoDe, datosPresupuestoDe } from "../descargas";
import { parseContactos, type ContactoAuto } from "../reportes/reporteEmail";
import type { Edificio } from "./useEdificio";

/** Columnas de `gestion` que se editan en "Datos del cliente". */
export const CLIENTE_KEYS = [
  "communityname", "adminname", "adminemail", "managementcompany", "buildingtype",
  "units", "buildingaddress", "comuna", "region", "nombre_portero",
] as const;
export type ClienteKey = (typeof CLIENTE_KEYS)[number];
export type ClienteForm = Record<ClienteKey, string>;

/** Cada lista de contactos se guarda en su propia columna: reportes o facturas. */
export const COLUMNAS_CONTACTO = ["contacto_automatizaciones", "contacto_administracion"] as const;
export type ColumnaContacto = (typeof COLUMNAS_CONTACTO)[number];
export type ContactosForm = Record<ColumnaContacto, ContactoAuto[]>;

export interface PresupuestoForm {
  moneda: string;
  presupuesto_total_deptos: string;
  descuento_porcentaje: string;
  precio_instalacion: string;
  anos_contrato: string;
  matriz_principal: string;
  recirculacion: string;
  torre_enfriamiento: boolean;
  monto_renting: string;
  metodo_cobro: string;
  /** Día de pago de cada mes: se pide solo al pasar a "Inmediato". */
  dia_pago: string;
  fecha_contrato_firmado: string;
  fecha_instalacion_equipos: string;
}

const texto = (v: unknown) => (v == null ? "" : String(v));
const num = (v: string) => (v === "" || v == null ? null : Number(v));
const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

const clienteDe = (item: Edificio): ClienteForm =>
  Object.fromEntries(CLIENTE_KEYS.map((k) => [k, texto(item[k])])) as ClienteForm;

const contactosDe = (item: Edificio): ContactosForm => ({
  contacto_automatizaciones: parseContactos(item.contacto_automatizaciones),
  contacto_administracion: parseContactos(item.contacto_administracion),
});

const presupuestoDe = (item: Edificio): PresupuestoForm => {
  const datos = datosPresupuestoDe(item);
  const contrato = dataContratoDe(item);
  return {
    moneda: texto(datos.moneda ?? "Pesos"),
    presupuesto_total_deptos: texto(datos.presupuesto_total_deptos),
    descuento_porcentaje: texto(datos.descuento_porcentaje),
    precio_instalacion: texto(datos.precio_instalacion),
    anos_contrato: texto(datos.anos_contrato),
    matriz_principal: texto(datos.matriz_principal),
    recirculacion: texto(datos.recirculacion),
    torre_enfriamiento: !!datos.torre_enfriamiento,
    monto_renting: texto(item.monto_renting),
    metodo_cobro: item.metodo_cobro ?? "Inmediato",
    dia_pago: "",
    fecha_contrato_firmado: texto(contrato.fecha_contrato_firmado).slice(0, 10),
    fecha_instalacion_equipos: texto(contrato.fecha_instalacion_equipos).slice(0, 10),
  };
};

const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Estado de la pestaña Información: datos del cliente, contactos y presupuesto/contrato.
 * Los cambios quedan "sin guardar" hasta `guardar()`, que escribe solo las partes que
 * cambiaron, con las mismas actualizaciones de `gestion` que antes tenía cada tarjeta.
 */
export const useEdificioInfoForm = (item: Edificio) => {
  const queryClient = useQueryClient();
  const [cliente, setCliente] = useState<ClienteForm>(() => clienteDe(item));
  const [contactos, setContactos] = useState<ContactosForm>(() => contactosDe(item));
  const [presupuesto, setPresupuesto] = useState<PresupuestoForm>(() => presupuestoDe(item));
  const [editandoPresupuesto, setEditandoPresupuesto] = useState(false);
  const [saving, setSaving] = useState(false);

  const base = useMemo(() => ({ cliente: clienteDe(item), contactos: contactosDe(item), presupuesto: presupuestoDe(item) }), [item]);
  const clienteDirty = !igual(cliente, base.cliente);
  const contactoDirty = (columna: ColumnaContacto) => !igual(contactos[columna], base.contactos[columna]);
  const presupuestoDirty = editandoPresupuesto && !igual(presupuesto, base.presupuesto);
  const dirty = clienteDirty || COLUMNAS_CONTACTO.some(contactoDirty) || presupuestoDirty;

  // Cambiar el método de cobro rehace los pagos pendientes; pasar a "Inmediato" exige el día de pago.
  const metodoOriginal = item.metodo_cobro ?? "Inmediato";
  const cambiaMetodo = editandoPresupuesto && presupuesto.metodo_cobro !== metodoOriginal;
  const diaPago = parseInt(presupuesto.dia_pago);
  const pideDiaPago = cambiaMetodo && presupuesto.metodo_cobro === "Inmediato";
  const faltaDiaPago = pideDiaPago && !(diaPago >= 1 && diaPago <= 31);

  /** Agrega un contacto a la lista (queda sin guardar). Devuelve el error de validación, si hay. */
  const agregarContacto = (columna: ColumnaContacto, nombreCrudo: string, emailCrudo: string): string | null => {
    const nombre = nombreCrudo.trim();
    const email = emailCrudo.trim().toLowerCase();
    if (!nombre) return "Ingresa el nombre";
    if (!isValidEmail(email)) return "Email inválido";
    if (contactos[columna].some((c) => c.email.toLowerCase() === email)) return "Ese email ya está en la lista";
    setContactos((p) => ({ ...p, [columna]: [...p[columna], { nombre, email }] }));
    return null;
  };

  const quitarContacto = (columna: ColumnaContacto, idx: number) =>
    setContactos((p) => ({ ...p, [columna]: p[columna].filter((_, i) => i !== idx) }));

  const editarPresupuesto = () => {
    setPresupuesto(presupuestoDe(item));
    setEditandoPresupuesto(true);
  };
  const cancelarPresupuesto = () => {
    setPresupuesto(presupuestoDe(item));
    setEditandoPresupuesto(false);
  };

  const guardarCliente = async () => {
    const { error } = await supabase.from("gestion").update({
      communityname: cliente.communityname || null,
      adminname: cliente.adminname || null,
      adminemail: cliente.adminemail || null,
      managementcompany: cliente.managementcompany || null,
      buildingtype: cliente.buildingtype || null,
      units: cliente.units === "" || cliente.units == null ? null : Number(cliente.units),
      buildingaddress: cliente.buildingaddress || null,
      comuna: cliente.comuna || null,
      region: cliente.region || null,
      nombre_portero: cliente.nombre_portero || null,
      updated_at: new Date().toISOString(),
    }).eq("id", item.id);
    if (error) throw error;
  };

  const guardarContactos = async (columna: ColumnaContacto) => {
    const { error } = await supabase
      .from("gestion")
      .update({ [columna]: contactos[columna], updated_at: new Date().toISOString() } as TablesUpdate<"gestion">)
      .eq("id", item.id);
    if (error) throw error;
  };

  const guardarPresupuesto = async () => {
    const newDatosPresupuesto = {
      ...datosPresupuestoDe(item),
      moneda: presupuesto.moneda,
      presupuesto_total_deptos: num(presupuesto.presupuesto_total_deptos),
      descuento_porcentaje: num(presupuesto.descuento_porcentaje),
      precio_instalacion: num(presupuesto.precio_instalacion),
      anos_contrato: num(presupuesto.anos_contrato),
      matriz_principal: num(presupuesto.matriz_principal),
      recirculacion: num(presupuesto.recirculacion),
      torre_enfriamiento: presupuesto.torre_enfriamiento,
    };
    const newDataPresupuesto = { ...((item.data_presupuesto as Record<string, unknown> | null) || {}), datos_presupuesto: newDatosPresupuesto };
    const newDataContrato = {
      ...((item.data_contrato as Record<string, unknown> | null) || {}),
      fecha_contrato_firmado: presupuesto.fecha_contrato_firmado || null,
      fecha_instalacion_equipos: presupuesto.fecha_instalacion_equipos || null,
    };
    // Primero los pagos: si fallan, el método de cobro queda como estaba.
    const fechapago = cambiaMetodo
      ? await reajustarPagosPendientes(item.id, presupuesto.metodo_cobro as MetodoCobroEdificio, diaPago)
      : null;
    const { error } = await supabase.from("gestion").update({
      data_presupuesto: newDataPresupuesto,
      data_contrato: newDataContrato,
      monto_renting: num(presupuesto.monto_renting),
      metodo_cobro: presupuesto.metodo_cobro,
      ...(fechapago ? { fechapago } : {}),
      updated_at: new Date().toISOString(),
    } as TablesUpdate<"gestion">).eq("id", item.id);
    if (error) throw error;
  };

  /** Guarda lo que cambió. Devuelve `true` si todo se guardó. */
  const guardar = async (): Promise<boolean> => {
    if (saving) return false;
    if (presupuestoDirty && faltaDiaPago) {
      toast.error("Falta el día de pago", { description: "Indica el día de cada mes (1 a 31) en que vence el pago." });
      return false;
    }
    setSaving(true);
    let ok = true;
    try {
      if (clienteDirty) await guardarCliente();
      for (const columna of COLUMNAS_CONTACTO) {
        if (contactoDirty(columna)) await guardarContactos(columna);
      }
      if (presupuestoDirty) await guardarPresupuesto();
      toast.success("Edificio actualizado", { description: "Los cambios se guardaron." });
    } catch (e) {
      if (import.meta.env.DEV) console.error(e);
      toast.error("No se pudieron guardar los cambios");
      ok = false;
    }
    await queryClient.invalidateQueries({ queryKey: ["edificio", item.id] });
    queryClient.invalidateQueries({ queryKey: GESTION_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: EDIFICIOS_QUERY_KEY });
    if (ok) {
      // Se vuelve a tomar lo guardado para que el formulario quede igual a la base.
      const fresco = queryClient.getQueryData<Edificio>(["edificio", item.id]) ?? item;
      setCliente(clienteDe(fresco));
      setContactos(contactosDe(fresco));
      setPresupuesto(presupuestoDe(fresco));
      setEditandoPresupuesto(false);
    }
    setSaving(false);
    return ok;
  };

  return {
    cliente,
    setClienteCampo: (k: ClienteKey, v: string) => setCliente((p) => ({ ...p, [k]: v })),
    contactos,
    agregarContacto,
    quitarContacto,
    presupuesto,
    setPresupuestoCampo: <K extends keyof PresupuestoForm>(k: K, v: PresupuestoForm[K]) => setPresupuesto((p) => ({ ...p, [k]: v })),
    editandoPresupuesto,
    editarPresupuesto,
    cancelarPresupuesto,
    cambiaMetodo,
    pideDiaPago,
    faltaDiaPago,
    dirty,
    saving,
    guardar,
  };
};

export type EdificioInfoForm = ReturnType<typeof useEdificioInfoForm>;
