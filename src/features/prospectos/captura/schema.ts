import { Briefcase, Building, Factory, Hospital, Landmark, type LucideIcon } from "lucide-react";
import { z } from "zod";

/** Mismo esquema y mismos mensajes que tenía el formulario de captura antes del asistente. */
export const capturaSchema = z.object({
  adminName: z.string().min(1, { message: "El nombre del administrador es obligatorio" }),
  adminEmail: z.string().email({ message: "Correo electrónico inválido" }).min(1, { message: "El correo del administrador es obligatorio" }),
  managementCompany: z.string().optional(),
  additionalATs: z.array(
    z.object({
      name: z.string().min(1, { message: "El nombre es obligatorio" }),
      email: z.string().email({ message: "Correo electrónico inválido" }).min(1, { message: "El correo es obligatorio" }),
    })
  ).optional(),
  communityName: z.string().min(1, { message: "El nombre de la comunidad es obligatorio" }),
  buildingAddress: z.string().optional(),
  comuna: z.string().optional(),
  region: z.string().optional(),
  buildingType: z.string().default("Condominio"),
  units: z.number().optional(),
  nombrePortero: z.string().optional(),
  notas: z.string().optional(),
});

export type CapturaValues = z.infer<typeof capturaSchema>;

export const CAPTURA_DEFAULTS: CapturaValues = {
  adminName: "",
  adminEmail: "",
  managementCompany: "",
  additionalATs: [],
  communityName: "",
  buildingAddress: "",
  comuna: "",
  region: "",
  buildingType: "Condominio",
  units: undefined,
  nombrePortero: "",
  notas: "",
};

export type BuildingType = "Condominio" | "Oficina" | "Hospitalario" | "Institucion" | "Industria";

/** Tipos de edificio: valor que se guarda, nombre de la tarjeta (plural) y nombre en singular. */
export const TIPOS_CAPTURA: { type: BuildingType; plural: string; label: string; icon: LucideIcon }[] = [
  { type: "Condominio", plural: "Condominios", label: "Condominio", icon: Building },
  { type: "Oficina", plural: "Oficinas", label: "Oficina", icon: Briefcase },
  { type: "Hospitalario", plural: "Hospitalarios", label: "Hospitalario", icon: Hospital },
  { type: "Institucion", plural: "Instituciones", label: "Institución", icon: Landmark },
  { type: "Industria", plural: "Industrias", label: "Industria", icon: Factory },
];

export const tipoCaptura = (type: BuildingType | null) => TIPOS_CAPTURA.find((t) => t.type === type) ?? null;

/** Nombre en singular del tipo elegido; "Condominio" mientras no se elige ninguno (igual que antes). */
export const tipoLabel = (type: BuildingType | null) => tipoCaptura(type)?.label ?? "Condominio";

/** Campos que valida cada paso antes de dejar avanzar (pasos 2 y 3). */
export const CAMPOS_POR_PASO: Record<number, (keyof CapturaValues)[]> = {
  2: ["adminName", "adminEmail", "managementCompany", "additionalATs"],
  3: ["communityName", "buildingAddress", "comuna", "region", "units", "nombrePortero", "notas"],
};
