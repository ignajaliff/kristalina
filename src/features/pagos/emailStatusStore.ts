import { useSyncExternalStore } from "react";

/**
 * Estado del envío del email de factura por edificio (id de gestión).
 * Vive fuera de React porque el email se envía en segundo plano después de
 * salir de la página "Emitir factura", y la lista lo muestra en la fila.
 */
export type FacturaEmailStatus = "sending" | "sent" | "error";

let statusById: Record<string, FacturaEmailStatus> = {};
const listeners = new Set<() => void>();

export const setFacturaEmailStatus = (gestionId: string, status: FacturaEmailStatus) => {
  statusById = { ...statusById, [gestionId]: status };
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useFacturaEmailStatus = () => useSyncExternalStore(subscribe, () => statusById);
