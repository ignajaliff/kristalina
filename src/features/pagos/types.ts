export interface PagoRecord {
  id?: string;
  mes: number;
  fecha_pago: string;
  monto: number;
  pagado: boolean;
  factura_url: string | null;
  fecha_pago_real: string | null;
  // Emisión de Factura fields
  fecha_emision?: string | null;
  fecha_confirmacion?: string | null;
  es_inmediato?: boolean;
}

export interface GestionItem {
  id: string;
  communityname: string | null;
  adminname: string | null;
  adminemail: string | null;
  managementcompany: string | null;
  buildingaddress: string | null;
  comuna: string | null;
  region: string | null;
  buildingtype: string | null;
  units: number | null;
  additional_at: unknown;
  /** Contactos de "Administración": reciben el email de factura. */
  contacto_administracion?: unknown;
  data_presupuesto: { datos_presupuesto?: { moneda?: string } } | null;
  data_contrato: unknown;
  mesrenting: number;
  monto_renting: number | null;
  fechapago: string;
  estadopago: string;
  metodo_cobro: string;
  pagos: PagoRecord[] | null;
  created_at: string;
  updated_at: string;
  vendedor_id: string | null;
}
