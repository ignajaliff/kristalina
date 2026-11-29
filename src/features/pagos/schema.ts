import { z } from "zod";

export const ESTADOS_PAGO_GESTION = ["No en fecha", "En fecha/No pagado", "Mes pagado"] as const;

/** Alta manual de un edificio en gestión (mismos tres campos que el formulario anterior). */
export const registrarEdificioSchema = z.object({
  mesrenting: z.coerce
    .number({ invalid_type_error: "El mes de renting es requerido" })
    .min(1, "El mes debe ser entre 1 y 12")
    .max(12, "El mes debe ser entre 1 y 12"),
  fechapago: z.string().min(1, "La fecha de pago es requerida"),
  estadopago: z.string().min(1),
});

export type RegistrarEdificioValues = z.infer<typeof registrarEdificioSchema>;

export const editarGestionSchema = z.object({
  fechapago: z.string().min(1, "La fecha de pago es requerida"),
});

export type EditarGestionValues = z.infer<typeof editarGestionSchema>;
