import { prepararFacturaEmail } from "@/features/pagos/facturaEmail";
import { buildReporteEmailHtml, joinNombres, type ContactoAuto } from "./reportes/reporteEmail";

export type TipoEmail = "reportes" | "administracion";

interface DatosCliente {
  id: string;
  communityname: string | null;
  adminname: string | null;
  adminemail: string | null;
}

export interface EmailPreview {
  titulo: string;
  /** Destinatarios, o el aviso de que no hay a quién enviarle. */
  para: string;
  asunto: string;
  /** HTML real del email; null si no hay ningún destinatario posible. */
  html: string | null;
}

const SIN_DESTINATARIOS = "No hay emails de contacto configurados para este edificio.";

const paraTexto = (contactos: ContactoAuto[], destinatarios: string[]) =>
  contactos.length > 0 ? destinatarios.join(", ") : `${destinatarios[0]} (administrador)`;

/**
 * Vista previa del email que recibe cada grupo de contactos, armada igual que al enviarlo:
 * si no hay contactos, va al email del administrador; el saludo usa los nombres.
 */
export const previewEmail = (tipo: TipoEmail, cliente: DatosCliente, contactos: ContactoAuto[]): EmailPreview => {
  const edificio = cliente.communityname || "—";

  if (tipo === "administracion") {
    const email = prepararFacturaEmail({ ...cliente, contacto_administracion: contactos });
    const asunto = email?.subject ?? `Factura Mensual – ${edificio}`;
    return {
      titulo: "Email de Administración",
      para: email ? paraTexto(contactos, email.destinatarios) : SIN_DESTINATARIOS,
      asunto,
      html: email?.bodyHtml ?? null,
    };
  }

  // Misma regla que `enviarReporteEmail`.
  let destinatarios = contactos.map((c) => c.email.trim());
  let nombres = contactos.map((c) => c.nombre.trim()).filter(Boolean);
  if (destinatarios.length === 0) {
    const fallback = (cliente.adminemail || "").trim();
    destinatarios = fallback ? [fallback] : [];
    if (cliente.adminname) nombres = [cliente.adminname];
  }
  const saludoNombres = joinNombres(nombres);
  const prefijoSaludo = nombres.length === 1 ? "Estimado" : "Estimados";
  const saludo = saludoNombres ? `${prefijoSaludo} ${saludoNombres}` : prefijoSaludo;

  return {
    titulo: "Email de Reportes",
    para: destinatarios.length > 0 ? paraTexto(contactos, destinatarios) : SIN_DESTINATARIOS,
    asunto: `Reporte Trimestral – ${edificio}`,
    html: destinatarios.length > 0 ? buildReporteEmailHtml(edificio, saludo) : null,
  };
};
