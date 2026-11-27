import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { type Json } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";
import { type DatosContrato } from "@/utils/contractPdfGenerator";
import { type CargaDirectaValues } from "../schema";
import { type Vendedor } from "./useVendedores";

const BUCKET = "presupuestos-pdf";

/** Marca en `datos_contrato` de los contratos creados por carga directa. */
export const ORIGEN_CARGA_DIRECTA = "carga_directa";

type CargaDirectaInput = {
  valores: CargaDirectaValues;
  vendedor: Vendedor;
  archivoPresupuesto: File | null;
  archivoContrato: File | null;
};

type ArchivoSubido = { path: string; url: string };

async function subirArchivo(prefijo: string, prospectoId: string, archivo: File): Promise<ArchivoSubido> {
  const extension = archivo.name.includes(".") ? archivo.name.split(".").pop()?.toLowerCase() : "pdf";
  const path = `${prefijo}_${prospectoId}_${Date.now()}.${extension}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, archivo, { contentType: archivo.type });
  if (error) throw error;
  return { path, url: supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl };
}

// Mismos campos que guarda "Enviar presupuesto": de acá salen después el monto
// del renting y la cantidad de pagos al pasar el cliente a Gestión.
const armarDatosPresupuesto = (v: CargaDirectaValues) => ({
  moneda: v.moneda,
  presupuesto_total_deptos: v.presupuesto_total_deptos,
  descuento_porcentaje: v.descuento_porcentaje ?? 0,
  precio_instalacion: v.precio_instalacion,
  anos_contrato: v.anos_contrato,
  matriz_principal: v.matriz_principal,
  recirculacion: v.recirculacion,
  torre_enfriamiento: v.torre_enfriamiento,
});

// Misma forma que guarda "Aceptar presupuesto". Los datos legales quedan vacíos
// porque el contrato se hizo fuera del sistema.
const armarDatosContrato = (v: CargaDirectaValues): DatosContrato => ({
  communityname: v.communityname,
  communityrut: v.communityrut,
  communityemail: v.communityemail,
  communityaddress: v.buildingaddress,
  communityregion: v.region,
  communityformationdate: "",
  communitynotary: "",
  legalrepresentative: "",
  legalrepresentativerut: "",
  legalrepresentativesociety: "",
  societyrut: "",
  societyformationdate: "",
  societyaddress: "",
  contextoempresa: "",
  legalrepresentativenationality: "",
  legalrepresentativemaritalstatus: "",
  legalrepresentativeprofession: "",
  societynotary: "",
  legalrepresentativephone: "",
  deviceinstallation: "",
  contractTerm: String(v.anos_contrato),
  personasadicionales: [],
  datos_presupuesto: armarDatosPresupuesto(v),
});

async function cargarClienteDirecto({ valores, vendedor, archivoPresupuesto, archivoContrato }: CargaDirectaInput) {
  const { data: prospecto, error: prospectoError } = await supabase
    .from("prospectos")
    .insert({
      communityname: valores.communityname,
      adminname: valores.adminname,
      adminemail: valores.adminemail,
      managementcompany: valores.managementcompany || null,
      buildingaddress: valores.buildingaddress || null,
      comuna: valores.comuna || null,
      region: valores.region || null,
      buildingtype: valores.buildingtype,
      units: valores.units ?? 0,
      nombre_portero: valores.nombre_portero || null,
      notas: valores.notas || null,
      vendedor_id: vendedor.id,
      vendedor: vendedor.nombre,
      estado_contacto: "Presupuesto Aceptado",
    })
    .select("id")
    .single();
  if (prospectoError) throw prospectoError;

  const subidos: ArchivoSubido[] = [];
  try {
    const docPresupuesto = archivoPresupuesto ? await subirArchivo("presupuesto", prospecto.id, archivoPresupuesto) : null;
    if (docPresupuesto) subidos.push(docPresupuesto);
    const docContrato = archivoContrato ? await subirArchivo("contrato", prospecto.id, archivoContrato) : null;
    if (docContrato) subidos.push(docContrato);

    const { error: presupuestoError } = await supabase.from("presupuestos").insert({
      prospecto_id: prospecto.id,
      estado: "Aceptado",
      fecha_aprobacion: valores.fecha_aprobacion,
      datos_presupuesto: armarDatosPresupuesto(valores),
      doc_presupuesto: docPresupuesto?.url ?? null,
    });
    if (presupuestoError) throw presupuestoError;

    const { error: contratoError } = await supabase.from("contratos").insert({
      prospecto_id: prospecto.id,
      estado_contrato: "Contrato no firmado",
      estado_equipos: "Equipos sin instalar",
      datos_contrato: { ...armarDatosContrato(valores), origen: ORIGEN_CARGA_DIRECTA } as unknown as Json,
      doc_contrato: docContrato?.url ?? null,
    });
    if (contratoError) throw contratoError;
  } catch (error) {
    // Deshacer: borrar el cliente arrastra su presupuesto y contrato (ON DELETE CASCADE).
    await supabase.from("prospectos").delete().eq("id", prospecto.id);
    if (subidos.length > 0) await supabase.storage.from(BUCKET).remove(subidos.map((a) => a.path));
    throw error;
  }
}

export function useCargaDirecta(onCompletado: () => void) {
  const { toast } = useToast();

  return useMutation({
    mutationFn: cargarClienteDirecto,
    onSuccess: () => {
      toast({
        title: "Cliente cargado",
        description: "Ya puedes controlar la firma del contrato y la instalación.",
      });
      onCompletado();
    },
    onError: (error) => {
      toast({
        title: "Error al cargar el cliente",
        description: "No se guardó nada. Intenta de nuevo o contacta al administrador.",
        variant: "destructive",
      });
      if (import.meta.env.DEV) console.error(error);
    },
  });
}
