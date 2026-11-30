import { queueAndSendEmail } from "@/utils/email";
import type { GestionItem } from "./types";

// ─── Email de factura (cuenta administracion@kristalina.cl) ──────────────────
// Al emitir una factura se envía un correo informativo al cliente con la factura
// adjunta. Reutiliza los "Contactos Automatizaciones" del edificio.
const KRISTALINA_LOGO_URL = "https://kristalina.nuvvora.com/kristalina-logo.png?v=2";

interface ContactoAuto { nombre: string; email: string; }
type ContactoCrudo = string | { nombre?: string; email?: string } | null;
export const parseContactos = (raw: unknown): ContactoAuto[] => {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((c: ContactoCrudo) => (typeof c === "string" ? { nombre: "", email: c } : { nombre: c?.nombre || "", email: c?.email || "" }))
    .filter((c: ContactoAuto) => c.email && c.email.trim());
};
const joinNombres = (nombres: string[]): string => {
  if (nombres.length === 0) return "";
  if (nombres.length === 1) return nombres[0];
  return `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}`;
};

// HTML del email de factura. Mismo "esqueleto" que el de reportes (responsive,
// full-width en PC, pie con logo) pero con acento VERDE para diferenciarlo.
const buildFacturaEmailHtml = (edificio: string, saludo: string): string => `
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="x-apple-disable-message-reformatting" />
<title>Factura Mensual</title>
<style>
  body { margin:0; padding:0; }
  @media only screen and (min-width:600px) {
    .ek-outer  { padding:0 !important; background:#ffffff !important; }
    .ek-card   { max-width:100% !important; width:100% !important; border-radius:0 !important; border-left:0 !important; border-right:0 !important; box-shadow:none !important; }
    .ek-header { padding:44px 10% !important; }
    .ek-body   { padding:52px 10% !important; }
    .ek-footer { padding:36px 10% !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:#F1F5F9;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1F5F9;font-family:Tenorite,Arial,Helvetica,sans-serif;">
    <tr><td class="ek-outer" align="center" style="padding:24px 0;">
      <table role="presentation" class="ek-card" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #E2E8F0;box-shadow:0 8px 28px rgba(15,23,42,0.10);font-family:Tenorite,Arial,Helvetica,sans-serif;">
        <tr><td class="ek-header" style="background:#0F2A52;padding:28px 32px;border-bottom:4px solid #10B981;">
          <p style="margin:0;color:#A7F3D0;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Facturación del mes</p>
          <h1 style="margin:6px 0 0;color:#ffffff;font-size:22px;font-weight:bold;">${edificio}</h1>
        </td></tr>
        <tr><td class="ek-body" style="padding:32px;color:#334155;font-size:14px;line-height:1.7;">
          <p style="margin:0;font-weight:bold;color:#1E293B;">${saludo},</p>
          <div style="line-height:16px;font-size:16px;">&nbsp;</div>
          <p style="margin:0;">Junto con saludar, les adjunto la factura correspondiente al <strong>servicio mensual de Kristalina</strong> para su revisión y gestión administrativa.</p>
          <div style="line-height:16px;font-size:16px;">&nbsp;</div>
          <p style="margin:0;">Agradecemos la confianza depositada en nuestro trabajo y la oportunidad de continuar acompañándolos en la operación y mantención del sistema.</p>
          <div style="line-height:16px;font-size:16px;">&nbsp;</div>
          <p style="margin:0;">Quedamos atentos a sus comentarios, consultas o cualquier antecedente adicional que requieran respecto del presente envío.</p>
          <div style="line-height:16px;font-size:16px;">&nbsp;</div>
          <p style="margin:0;">Sin otro particular, les saluda atentamente,</p>
          <div style="line-height:8px;font-size:8px;">&nbsp;</div>
          <p style="margin:0;font-size:15px;font-weight:bold;color:#1A367F;">Administración</p>
          <div style="margin-top:22px;padding:12px 16px;background:#ECFDF5;border:1px solid #A7F3D0;border-radius:10px;">
            <p style="margin:0;font-size:12px;color:#047857;">📎 Factura adjunta.</p>
          </div>
        </td></tr>
        <tr><td class="ek-footer" style="padding:24px 32px;border-top:1px solid #E2E8F0;text-align:center;background:#ffffff;">
          ${KRISTALINA_LOGO_URL ? `<img src="${KRISTALINA_LOGO_URL}" alt="Kristalina" width="170" style="display:block;margin:0 auto 10px;max-width:170px;height:auto;" />` : ""}
          <p style="margin:0;font-size:11px;color:#94A3B8;">Kristalina · Tratamiento de agua · www.kristalina.cl</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`.trim();

type FacturaEmailItem = Pick<GestionItem, "id" | "communityname" | "adminname" | "adminemail" | "contacto_administracion">;

/**
 * Arma el email de factura (destinatarios, asunto y HTML). Destinatarios: los contactos de
 * "Administración" del edificio; si no hay, cae al adminemail. Devuelve null si no hay a quién enviar.
 * Lo usan el envío y la vista previa, así se ve exactamente lo que se manda.
 */
export const prepararFacturaEmail = (item: FacturaEmailItem) => {
  // Los emails de factura van a los contactos de "Administración".
  const contactos = parseContactos(item.contacto_administracion);
  let destinatarios = contactos.map((c) => c.email.trim());
  let nombres = contactos.map((c) => c.nombre.trim()).filter(Boolean);

  if (destinatarios.length === 0) {
    const fallback = (item.adminemail || "").trim();
    if (!fallback) return null;
    destinatarios = [fallback];
    if (item.adminname) nombres = [item.adminname];
  }

  const saludoNombres = joinNombres(nombres);
  const prefijoSaludo = nombres.length === 1 ? "Estimado" : "Estimados";
  const saludo = saludoNombres ? `${prefijoSaludo} ${saludoNombres}` : prefijoSaludo;
  const edificio = item.communityname || "—";

  return { destinatarios, nombres, subject: `Factura Mensual – ${edificio}`, bodyHtml: buildFacturaEmailHtml(edificio, saludo) };
};

// Envía el email de factura al cliente (cuenta administración).
export const enviarFacturaEmail = async (item: FacturaEmailItem, facturaUrl: string, fileName: string) => {
  const email = prepararFacturaEmail(item);
  if (!email) {
    return { queued: false, sent: false, message: "No hay emails de contacto configurados para este edificio." };
  }
  const { destinatarios, nombres, subject, bodyHtml } = email;

  return queueAndSendEmail({
    toEmail: destinatarios[0],
    toName: nombres[0] || item.adminname || undefined,
    cc: destinatarios.slice(1),
    subject,
    bodyHtml,
    attachmentUrl: facturaUrl,
    attachmentFilename: fileName,
    tipo: "aviso_pago",
    relatedId: item.id,
  });
};
