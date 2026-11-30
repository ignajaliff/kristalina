/** Los tres servicios de la empresa. Hoy solo Kristalina K-1 tiene datos y módulos en el sistema. */
export type ServicioId = "k1" | "klean" | "katharos";
/** Lo que puede estar activo en pantalla: un servicio o el panel global. */
export type ServicioActivo = ServicioId | "global";

export interface Servicio {
  id: ServicioId;
  nombre: string;
  logo: string;
  /** Alto del logo (px) en la cabecera del menú, en la tarjeta del panel global y en "Otros servicios". */
  logoAlto: { cabecera: number; tarjeta: number; chico: number };
  /** Ruta del dashboard del servicio. */
  ruta: string;
  /** Solo K-1 tiene ventas y gestión; los demás muestran únicamente su dashboard. */
  tieneModulos: boolean;
}

export const SERVICIOS: Servicio[] = [
  {
    id: "k1",
    nombre: "Kristalina K-1",
    logo: "/kristalina-logo.png",
    logoAlto: { cabecera: 34, tarjeta: 28, chico: 22 },
    ruta: "/admin",
    tieneModulos: true,
  },
  {
    id: "klean",
    nombre: "Kristalina Klean",
    logo: "/kristalina-klean-logo.png",
    logoAlto: { cabecera: 36, tarjeta: 30, chico: 24 },
    ruta: "/admin/servicio/klean",
    tieneModulos: false,
  },
  {
    id: "katharos",
    nombre: "Katharos",
    logo: "/katharos-logo.png",
    logoAlto: { cabecera: 26, tarjeta: 21, chico: 17 },
    ruta: "/admin/servicio/katharos",
    tieneModulos: false,
  },
];

export const RUTA_PANEL_GLOBAL = "/admin/global";

export const getServicio = (id: ServicioId): Servicio => SERVICIOS.find((s) => s.id === id) ?? SERVICIOS[0];

/** Clases de color fijas por servicio, para usarlas fuera del servicio activo (panel global, menú). */
export const SERVICIO_COLOR: Record<ServicioId, { text: string; hoverText: string; bg: string; soft: string; hoverSoft: string; chart: string; gradient: string }> = {
  k1: { text: "text-k1", hoverText: "hover:text-k1", bg: "bg-k1", soft: "bg-k1-soft", hoverSoft: "hover:bg-k1-soft", chart: "bg-k1-chart", gradient: "bg-gradient-to-br from-k1-from to-k1-to" },
  klean: { text: "text-klean", hoverText: "hover:text-klean", bg: "bg-klean", soft: "bg-klean-soft", hoverSoft: "hover:bg-klean-soft", chart: "bg-klean-chart", gradient: "bg-gradient-to-br from-klean-from to-klean-to" },
  katharos: { text: "text-katharos", hoverText: "hover:text-katharos", bg: "bg-katharos", soft: "bg-katharos-soft", hoverSoft: "hover:bg-katharos-soft", chart: "bg-katharos-chart", gradient: "bg-gradient-to-br from-katharos-from to-katharos-to" },
};

/** Deduce qué está activo a partir de la ruta. El vendedor siempre trabaja en K-1. */
export const servicioDeRuta = (pathname: string): ServicioActivo => {
  if (pathname === RUTA_PANEL_GLOBAL || pathname.startsWith(`${RUTA_PANEL_GLOBAL}/`)) return "global";
  const match = pathname.match(/^\/admin\/servicio\/(klean|katharos)(\/|$)/);
  if (match) return match[1] as ServicioId;
  return "k1";
};
