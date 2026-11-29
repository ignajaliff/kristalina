import { z } from "zod";
import { ESTADOS_PROSPECTO } from "./types";

const opcional = z.string().trim().optional().or(z.literal(""));

export const prospectoSchema = z.object({
  communityname: z.string().trim().min(1, "El nombre de la comunidad es obligatorio"),
  buildingaddress: opcional,
  comuna: opcional,
  region: opcional,
  buildingtype: z.string().min(1, "Elige el tipo de edificio"),
  units: z.coerce.number().int("Debe ser un número entero").min(0, "No puede ser negativo"),
  nombre_portero: opcional,
  notas: opcional,
  adminname: z.string().trim().min(1, "El nombre del administrador es obligatorio"),
  adminemail: z.string().trim().min(1, "El email es obligatorio").email("Email inválido"),
  managementcompany: opcional,
  additional_at: z.array(
    z.object({
      name: z.string().trim().min(1, "El nombre es obligatorio"),
      email: z.string().trim().email("Email inválido"),
    })
  ),
  estado_contacto: z.string(),
});

export type ProspectoFormValues = z.infer<typeof prospectoSchema>;

export const ESTADOS_EDITABLES: readonly string[] = ESTADOS_PROSPECTO;
