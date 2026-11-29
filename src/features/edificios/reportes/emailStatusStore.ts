import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import type { Edificio } from "../hooks/useEdificio";
import { enviarReporteEmail } from "./reporteEmail";
import type { ReporteCreado } from "./crearReporte";

// Estado del envío de email por reporte (solo para los creados en esta sesión).
// Vive fuera de React porque el envío arranca en la página "Nuevo reporte" y el
// progreso (ruedita → enviado) se muestra en la fila del reporte, en el detalle.
export type EmailStatus = "sending" | "sent" | "error";

let statusById: Record<string, EmailStatus> = {};
const listeners = new Set<() => void>();

const setStatus = (reportId: string, status: EmailStatus) => {
  statusById = { ...statusById, [reportId]: status };
  listeners.forEach((l) => l());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useReporteEmailStatus = () => useSyncExternalStore(subscribe, () => statusById);

/** Envía el email del reporte en segundo plano y va publicando el progreso. */
export const enviarReporteEnSegundoPlano = async (item: Edificio, reporte: ReporteCreado) => {
  setStatus(reporte.reportId, "sending");
  try {
    const result = await enviarReporteEmail(item, reporte.pdfUrl, reporte.fileName, reporte.reportId);
    setStatus(reporte.reportId, result.sent ? "sent" : "error");
    if (!result.sent) {
      toast.warning(result.message || "El reporte quedó pendiente de envío por email.");
    }
  } catch (err) {
    console.error("Error enviando el reporte por email:", err);
    setStatus(reporte.reportId, "error");
    toast.error("El reporte se creó, pero falló el envío por email.");
  }
};
