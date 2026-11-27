import { z } from "zod";

// Carga directa: crea de una vez el cliente, su presupuesto ya aceptado y el
// contrato, para clientes cuyo proceso comercial se hizo fuera del sistema.

export const TIPOS_EDIFICIO = ["Condominio", "Oficina", "Hospitalario", "Institucion", "Industria"] as const;

export const TIPO_EDIFICIO_LABEL: Record<(typeof TIPOS_EDIFICIO)[number], string> = {
  Condominio: "Condominio",
  Oficina: "Oficina",
  Hospitalario: "Hospitalario",
  Institucion: "Institución",
  Industria: "Industria",
};

const REQUERIDO = "Requerido";

const texto = z.string().trim();
const textoRequerido = texto.min(1, REQUERIDO);
const numero = z.number({ required_error: REQUERIDO, invalid_type_error: REQUERIDO });

const hoy = () => new Date().toLocaleDateString("en-CA"); // yyyy-mm-dd en hora local

export const cargaDirectaSchema = z.object({
  // Edificio
  buildingtype: z.enum(TIPOS_EDIFICIO),
  communityname: textoRequerido,
  adminname: textoRequerido,
  adminemail: textoRequerido.email("Email inválido"),
  managementcompany: texto,
  buildingaddress: texto,
  comuna: texto,
  region: texto,
  units: numero.int("Debe ser un número entero").min(0, "No puede ser negativo").optional(),
  nombre_portero: texto,
  notas: texto,
  vendedor_id: textoRequerido,

  // Presupuesto
  moneda: z.enum(["Pesos", "UF"]),
  presupuesto_total_deptos: numero.positive("Debe ser mayor a 0"),
  descuento_porcentaje: numero.min(0, "Entre 0 y 100").max(100, "Entre 0 y 100").optional(),
  precio_instalacion: numero.positive("Debe ser mayor a 0"),
  anos_contrato: numero.int("Debe ser un número entero").positive("Debe ser mayor a 0"),
  matriz_principal: numero.int("Debe ser un número entero").min(1, "Mínimo 1"),
  recirculacion: numero.int("Debe ser un número entero").min(1, "Mínimo 1"),
  torre_enfriamiento: z.boolean(),
  fecha_aprobacion: textoRequerido.refine((v) => v <= hoy(), "No puede ser una fecha futura"),

  // Comunidad (datos que aparecen en el contrato y en los reportes)
  communityrut: textoRequerido,
  communityemail: textoRequerido.email("Email inválido"),
});

export type CargaDirectaValues = z.infer<typeof cargaDirectaSchema>;

export const cargaDirectaDefaults = (vendedorId: string): Partial<CargaDirectaValues> => ({
  buildingtype: "Condominio",
  communityname: "",
  adminname: "",
  adminemail: "",
  managementcompany: "",
  buildingaddress: "",
  comuna: "",
  region: "",
  nombre_portero: "",
  notas: "",
  vendedor_id: vendedorId,
  moneda: "Pesos",
  matriz_principal: 1,
  recirculacion: 1,
  torre_enfriamiento: false,
  fecha_aprobacion: hoy(),
  communityrut: "",
  communityemail: "",
});
