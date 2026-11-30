import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getServicio, servicioDeRuta, type Servicio, type ServicioActivo } from "./servicios";

interface ServicioActual {
  activo: ServicioActivo;
  esGlobal: boolean;
  /** Datos del servicio activo; null en el panel global. */
  servicio: Servicio | null;
}

/** Servicio activo según la ruta actual. */
export const useServicio = (): ServicioActual => {
  const { pathname } = useLocation();
  const activo = servicioDeRuta(pathname);
  return { activo, esGlobal: activo === "global", servicio: activo === "global" ? null : getServicio(activo) };
};

/**
 * Marca el servicio activo en <html data-servicio> para que los tokens de color
 * (--primary, --accent, degradado de marca) cambien también en los portales (selects, popups).
 */
export const useTemaServicio = (activo: ServicioActivo | null) => {
  useEffect(() => {
    const root = document.documentElement;
    if (activo) root.dataset.servicio = activo;
    else delete root.dataset.servicio;
    return () => {
      delete root.dataset.servicio;
    };
  }, [activo]);
};
