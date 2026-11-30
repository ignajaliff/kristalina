import { useEffect, useState } from "react";

/**
 * Guarda de salida: si hay cambios sin guardar, en vez de salir abre el `ExitDialog`.
 *
 *   const guard = useExitGuard(isDirty);
 *   <PageShell onBack={() => guard.salir(() => navigate(LISTA))} … />
 *   <ExitDialog open={guard.abierto} onClose={guard.cancelar} onDiscard={guard.continuar}
 *               onSave={async () => { await guardar(); guard.continuar(); }} … />
 */
export const useExitGuard = (dirty: boolean) => {
  const [pendiente, setPendiente] = useState<(() => void) | null>(null);

  // Aviso del navegador al cerrar o recargar la pestaña con cambios.
  useEffect(() => {
    if (!dirty) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [dirty]);

  return {
    /** Ejecuta `ir` si no hay cambios; si los hay, abre el aviso. */
    salir: (ir: () => void) => {
      if (dirty) setPendiente(() => ir);
      else ir();
    },
    abierto: pendiente !== null,
    cancelar: () => setPendiente(null),
    /** Cierra el aviso y sale a donde se había pedido. */
    continuar: () => {
      const ir = pendiente;
      setPendiente(null);
      ir?.();
    },
  };
};
