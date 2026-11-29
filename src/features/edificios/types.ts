// Tipos compartidos del detalle de edificio (pagos y reportes).
export interface PagoRecord {
  mes: number;
  fecha_pago: string;
  monto: number;
  pagado: boolean;
  factura_url: string | null;
  fecha_pago_real: string | null;
  fecha_emision?: string | null;
  fecha_confirmacion?: string | null;
  es_inmediato?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface ActividadRow {
  item: string;
  horario_activo: string;
  horario_reposo: string;
}

export const EMPTY_ACTIVIDAD: ActividadRow[] = Array.from({ length: 8 }, () => ({
  item: "",
  horario_activo: "",
  horario_reposo: "",
}));
