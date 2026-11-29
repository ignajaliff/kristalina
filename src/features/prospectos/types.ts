import type { Tables } from "@/integrations/supabase/types";

export type Prospecto = Tables<"prospectos">;

/** Etapas del prospecto antes de tener presupuesto. */
export const ESTADOS_PROSPECTO = ["Primer Contacto", "Segundo Contacto"] as const;
export type EstadoProspecto = (typeof ESTADOS_PROSPECTO)[number];
export const ESTADO_PRESUPUESTO_ENVIADO = "Presupuesto Enviado";

/** Pasos que se muestran en el detalle (los dos de contacto + el presupuesto). */
export const PASOS_PROSPECTO = [...ESTADOS_PROSPECTO, ESTADO_PRESUPUESTO_ENVIADO] as const;

export const ESTADO_LABEL: Record<string, string> = {
  "Primer Contacto": "Primer contacto",
  "Segundo Contacto": "Segundo contacto",
  "Presupuesto Enviado": "Presupuesto enviado",
};

export const TIPOS_EDIFICIO = [
  { value: "Condominio", label: "Condominio" },
  { value: "Oficina", label: "Oficina" },
  { value: "Hospitalario", label: "Hospitalario" },
  { value: "Institucion", label: "Institución" },
  { value: "Industria", label: "Industria" },
];

/** Colores del badge de estado (tokens del sistema). */
export const estadoBadgeClass = (estado: string | null) => {
  if (estado === "Primer Contacto") return "border-primary/20 bg-accent text-primary hover:bg-accent";
  if (estado === "Segundo Contacto") return "border-warning/30 bg-warning/10 text-warning hover:bg-warning/10";
  return "border-border bg-muted text-muted-foreground hover:bg-muted";
};

export const tipoEdificioLabel = (value: string) => TIPOS_EDIFICIO.find((t) => t.value === value)?.label ?? value;

/** Próxima acción según la etapa: confirmar el primer contacto o enviar el presupuesto. */
export const siguientePaso = (estado: string | null) => {
  if (estado === "Primer Contacto") return { estado: "Segundo Contacto", label: "Confirmar primer contacto" } as const;
  if (estado === "Segundo Contacto") return { estado: ESTADO_PRESUPUESTO_ENVIADO, label: "Enviar presupuesto" } as const;
  return null;
};

/** Datos mínimos para avanzar de etapa (el presupuesto los necesita). */
export const camposProspectoFaltantes = (p: { adminname?: string | null; adminemail?: string | null; units?: number | null }) => {
  const faltantes: string[] = [];
  if (!p.adminname?.trim()) faltantes.push("Nombre del administrador");
  if (!p.adminemail?.trim()) faltantes.push("Email del administrador");
  if (!p.units || p.units <= 0) faltantes.push("Unidades");
  return faltantes;
};

export interface ContactoAdicional {
  name: string;
  email: string;
}

export const contactosAdicionales = (value: Prospecto["additional_at"]): ContactoAdicional[] =>
  Array.isArray(value) ? (value as unknown as ContactoAdicional[]).filter((c) => c && (c.name || c.email)) : [];

export const diasDesde = (fecha: string) =>
  Math.max(0, Math.floor((Date.now() - new Date(fecha).getTime()) / 86_400_000));

export const haceTexto = (fecha: string) => {
  const dias = diasDesde(fecha);
  if (dias === 0) return "Hoy";
  if (dias === 1) return "Hace 1 día";
  if (dias < 30) return `Hace ${dias} días`;
  const meses = Math.floor(dias / 30);
  return meses === 1 ? "Hace 1 mes" : `Hace ${meses} meses`;
};

/** Filtro por antigüedad del registro. */
export const PERIODOS = [
  { value: "7d", label: "Últimos 7 días" },
  { value: "30d", label: "Último mes" },
  { value: "mas30", label: "Más de 1 mes" },
];

export const enPeriodo = (fecha: string, periodo?: string) => {
  if (!periodo) return true;
  const dias = diasDesde(fecha);
  if (periodo === "7d") return dias <= 7;
  if (periodo === "30d") return dias <= 30;
  if (periodo === "mas30") return dias > 30;
  return true;
};
