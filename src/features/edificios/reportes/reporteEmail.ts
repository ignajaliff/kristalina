import { queueAndSendEmail } from "@/utils/email";

// Normaliza los contactos de automatizaciones. Soporta el formato nuevo
// ({nombre,email}) y el viejo (string suelto = solo email).
export interface ContactoAuto { nombre: string; email: string; }
export const parseContactos = (raw: any): ContactoAuto[] => {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((c: any) => (typeof c === "string" ? { nombre: "", email: c } : { nombre: c?.nombre || "", email: c?.email || "" }))
    .filter((c: ContactoAuto) => c.email && c.email.trim());
};

// Une nombres en lenguaje natural: "Juan", "Juan y María", "Juan, María y Pedro".
export const joinNombres = (nombres: string[]): string => {
  if (nombres.length === 0) return "";
  if (nombres.length === 1) return nombres[0];
  return `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}`;
};

// URL pública del logo de Kristalina para mostrarlo en el email (los clientes de
// correo bloquean imágenes locales/base64, necesita una URL accesible).
// Pegar acá la URL del logo desplegado (ej: https://<dominio-de-la-app>/kristalina-logo.png).
// Si queda vacío, el email se envía igual pero sin el logo.
const KRISTALINA_LOGO_URL = "https://kristalina.nuvvora.com/kristalina-logo.png?v=2";

// Arma el HTML moderno del email del reporte, con el estilo del sistema.
export const buildReporteEmailHtml = (edificio: string, saludo: string): string => `
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="x-apple-disable-message-reformatting" />
<title>Reporte Trimestral</title>
<style>
  /* Base = mobile (idéntico a como estaba). Los estilos inline son el fallback
     para clientes que ignoran <style> (ej. Outlook desktop). */
  body { margin:0; padding:0; }
  /* Desktop / pantallas grandes: el email ocupa TODO el ancho (full-bleed),
     sin tarjeta flotando en el medio. Se quitan márgenes, esquinas y sombra;
     el padding lateral en % mantiene el texto legible y con aire. */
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
        <tr><td class="ek-header" style="background:#0F2A52;padding:28px 32px;border-bottom:4px solid #1A367F;">
          <p style="margin:0;color:#BFDBFE;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Reporte Trimestral</p>
          <h1 style="margin:6px 0 0;color:#ffffff;font-size:22px;font-weight:bold;">${edificio}</h1>
        </td></tr>
        <tr><td class="ek-body" style="padding:32px;color:#334155;font-size:14px;line-height:1.7;">
          <p style="margin:0;font-weight:bold;color:#1E293B;">${saludo},</p>
          <div style="line-height:16px;font-size:16px;">&nbsp;</div>
          <p style="margin:0;">Junto con saludar, les adjunto el reporte trimestral correspondiente a <strong>${edificio}</strong> para su revisión.</p>
          <div style="line-height:16px;font-size:16px;">&nbsp;</div>
          <p style="margin:0;">Agradecemos la confianza depositada en nuestro trabajo y esperamos que la información adjunta sea de utilidad para el seguimiento y control del proceso realizado.</p>
          <div style="line-height:16px;font-size:16px;">&nbsp;</div>
          <p style="margin:0;">Quedamos atentos a sus comentarios, observaciones o cualquier consulta adicional que pueda surgir al respecto.</p>
          <div style="line-height:16px;font-size:16px;">&nbsp;</div>
          <p style="margin:0;">Sin otro particular, les saluda atentamente,</p>
          <div style="line-height:8px;font-size:8px;">&nbsp;</div>
          <p style="margin:0;font-size:15px;font-weight:bold;color:#1A367F;">Gerencia Técnica</p>
          <div style="margin-top:22px;padding:12px 16px;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:10px;">
            <p style="margin:0;font-size:12px;color:#1A367F;">📎 Reporte adjunto en PDF.</p>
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

// Envía por email el PDF ya generado (no lo regenera).
// Destinatarios = los contactos de "Contacto Automatizaciones" del edificio.
// Si no hay ninguno configurado, cae al email del administrador (adminemail).
export const enviarReporteEmail = async (item: any, pdfUrl: string, fileName: string, reportId: string) => {
  const contactos = parseContactos(item.contacto_automatizaciones);
  let destinatarios = contactos.map(c => c.email.trim());
  let nombres = contactos.map(c => c.nombre.trim()).filter(Boolean);

  // Respaldo: si no hay contactos configurados, usar el email del administrador.
  if (destinatarios.length === 0) {
    const fallback = (item.adminemail || "").trim();
    if (!fallback) {
      return { queued: false, sent: false, message: "No hay emails de contacto configurados para este edificio." };
    }
    destinatarios = [fallback];
    if (item.adminname) nombres = [item.adminname];
  }

  const edificio = item.communityname || "—";
  const saludoNombres = joinNombres(nombres);
  // "Estimado" si hay un solo contacto; "Estimados" si son dos o más.
  const prefijoSaludo = nombres.length === 1 ? "Estimado" : "Estimados";
  const saludo = saludoNombres ? `${prefijoSaludo} ${saludoNombres}` : prefijoSaludo;

  return queueAndSendEmail({
    toEmail: destinatarios[0],
    toName: nombres[0] || item.adminname || undefined,
    cc: destinatarios.slice(1),
    subject: `Reporte Trimestral – ${edificio}`,
    bodyHtml: buildReporteEmailHtml(edificio, saludo),
    attachmentUrl: pdfUrl,
    attachmentFilename: fileName,
    tipo: "reporte",
    relatedId: reportId,
  });
};
