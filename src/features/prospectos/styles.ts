/** Etiqueta de campo en las páginas de prospectos: chica, media y en tinta secundaria. */
export const labelClass = "text-[12.5px] font-medium leading-[17px] text-subtle";

/** Campo compacto (38px) para que el detalle entre en una sola pantalla. */
export const inputClass = "h-[38px] rounded-[11px] px-3";

/**
 * Tarjeta con el degradado del servicio activo (estado del prospecto, franja de datos):
 * una luz clara arriba a la derecha sobre el color primario, más oscuro hacia la izquierda.
 */
export const gradServicioClass =
  "text-primary-foreground bg-[radial-gradient(120%_140%_at_100%_0%,hsl(var(--brand-from)/0.85)_0%,hsl(var(--brand-from)/0)_55%),linear-gradient(135deg,hsl(var(--foreground)/0.3)_0%,hsl(var(--foreground)/0)_60%),linear-gradient(135deg,hsl(var(--primary))_0%,hsl(var(--primary))_60%,hsl(var(--brand-from))_100%)] shadow-[0_20px_40px_-24px_hsl(var(--primary)/0.75)]";
