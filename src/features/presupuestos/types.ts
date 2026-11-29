export interface DatosPresupuesto {
  moneda: "Pesos" | "UF";
  presupuesto_total_deptos: number;
  descuento_porcentaje: number;
  precio_instalacion: number;
  anos_contrato: number;
  matriz_principal: number;
  recirculacion: number;
  torre_enfriamiento: boolean;
}

export const DATOS_PRESUPUESTO_INICIALES: DatosPresupuesto = {
  moneda: "Pesos",
  presupuesto_total_deptos: 0,
  descuento_porcentaje: 0,
  precio_instalacion: 0,
  anos_contrato: 0,
  matriz_principal: 1,
  recirculacion: 1,
  torre_enfriamiento: false,
};

/** Datos del prospecto que necesita el envío del presupuesto (PDF, email y webhook). */
export interface ClientePresupuesto {
  id: string;
  adminname: string;
  adminemail: string;
  communityname: string;
  buildingaddress: string | null;
  buildingtype: string;
  units: number;
  vendedor: string | null;
}

/**
 * Campos obligatorios: alimentan el contrato y la gestión del edificio,
 * así que se piden aunque se adjunte un documento hecho a mano.
 */
export const camposPresupuestoFaltantes = (datos: DatosPresupuesto): string[] => {
  const faltantes: string[] = [];
  if (!datos.presupuesto_total_deptos || datos.presupuesto_total_deptos <= 0) faltantes.push("Presupuesto total deptos");
  if (!datos.precio_instalacion || datos.precio_instalacion <= 0) faltantes.push("Precio instalación");
  if (!datos.anos_contrato || datos.anos_contrato <= 0) faltantes.push("Años contrato");
  if (!datos.matriz_principal || datos.matriz_principal < 1) faltantes.push("Matriz principal");
  if (!datos.recirculacion || datos.recirculacion < 1) faltantes.push("Recirculación");
  return faltantes;
};
