import { z } from "zod";

export const editarGestionSchema = z.object({
  fechapago: z.string().min(1, "La fecha de pago es requerida"),
});

export type EditarGestionValues = z.infer<typeof editarGestionSchema>;
