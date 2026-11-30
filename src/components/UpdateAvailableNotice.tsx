import { useState } from "react";
import { RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVersionCheck } from "@/hooks/useVersionCheck";

// ═══════════════════════════════════════════════════════════════════════════
// Aviso flotante de versión nueva
// ═══════════════════════════════════════════════════════════════════════════
// Aparece abajo a la izquierda (el toaster de la app ocupa la derecha) cuando
// se detecta un deploy nuevo mientras la pestaña está abierta. El botón
// "Actualizar" recarga trayendo el index.html y los bundles nuevos, sin que el
// usuario tenga que hacer recarga dura ni abrir una ventana de incógnito.
const UpdateAvailableNotice = () => {
  const { updateAvailable, applyUpdate } = useVersionCheck();
  const [dismissed, setDismissed] = useState(false);
  const [updating, setUpdating] = useState(false);

  if (!updateAvailable || dismissed) return null;

  const handleUpdate = () => {
    setUpdating(true);
    void applyUpdate();
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed z-[100] bottom-4 left-4 right-4 sm:right-auto sm:bottom-6 sm:left-6 sm:w-[360px] animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div className="relative rounded-card bg-card p-4 shadow-toast">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Cerrar aviso"
          className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-start gap-3 pr-6">
          <div className="shrink-0 rounded-xl bg-accent p-2">
            <RefreshCw className="h-4 w-4 text-primary" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium leading-tight text-foreground">
              Hay una versión nueva
            </p>
            <p className="text-xs text-muted-foreground mt-1 leading-snug">
              Se publicó una actualización del sistema. Actualizá para usar la última versión.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-3.5 pl-[52px]">
          <Button
            size="sm"
            onClick={handleUpdate}
            disabled={updating}
            className="h-8 gap-1.5 px-4 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${updating ? "animate-spin" : ""}`} />
            {updating ? "Actualizando..." : "Actualizar"}
          </Button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            disabled={updating}
            className="h-8 rounded-field px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
          >
            Después
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpdateAvailableNotice;
