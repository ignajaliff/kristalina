/** Filtros de la lista de prospectos. */
export interface FiltrosProspectos {
  query: string;
  /** "" = todos. */
  estado: string;
  tipo: string;
  periodo: string;
}

export const FILTROS_VACIOS: FiltrosProspectos = { query: "", estado: "", tipo: "", periodo: "" };
