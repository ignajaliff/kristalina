import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface UnsavedBarProps {
  /** Hay cambios sin guardar. */
  show: boolean;
  /** Guardar con un manejador propio. Si no se pasa, el botón envía el formulario indicado en `formId`. */
  onSave?: () => void;
  /** `id` del <form> que el botón envía cuando no hay `onSave` (la barra se dibuja fuera del formulario). */
  formId?: string;
  saving?: boolean;
  /** Hay cambios pero todavía no se pueden guardar (el motivo va en `label`). */
  disabled?: boolean;
  label?: string;
  saveLabel?: string;
}

/**
 * Barra flotante oscura que aparece abajo al editar: "Cambios sin guardar" + "Guardar cambios".
 * Reemplaza a los botones Cancelar / Guardar del encabezado.
 * Se dibuja en <body> (portal): dentro de un contenedor animado dejaría de quedar fija en pantalla.
 */
const UnsavedBar = ({ show, onSave, formId, saving, disabled, label = "Cambios sin guardar", saveLabel = "Guardar cambios" }: UnsavedBarProps) => {
  // Mientras la barra está visible, la página deja lugar abajo (ver `.kr-page` en index.css) para que no tape contenido.
  useEffect(() => {
    if (!show) return;
    document.body.dataset.unsavedBar = "";
    return () => {
      delete document.body.dataset.unsavedBar;
    };
  }, [show]);

  return createPortal(
  <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 lg:left-[268px]" aria-live="polite">
    <div
      className={cn(
        "flex items-center gap-3.5 rounded-full bg-foreground py-2 pl-5 pr-2 text-primary-foreground shadow-float transition-[opacity,transform] duration-500 ease-kr",
        show ? "pointer-events-auto translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      )}
      aria-hidden={!show}
    >
      <span className="h-2 w-2 rounded-full bg-state-pending shadow-[0_0_0_4px_hsl(var(--state-pending)/0.2)]" />
      <span className="whitespace-nowrap text-sm">{label}</span>
      <button
        type={onSave ? "button" : "submit"}
        form={onSave ? undefined : formId}
        onClick={onSave}
        disabled={!show || saving || disabled}
        tabIndex={show ? 0 : -1}
        className="flex h-[42px] items-center gap-2 whitespace-nowrap rounded-full bg-primary px-5 text-[14.5px] font-medium text-primary-foreground transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[.97] disabled:opacity-70"
      >
        {saving ? <Loader2 className="h-[15px] w-[15px] animate-spin" /> : <Check className="h-[15px] w-[15px]" strokeWidth={2.25} />}
        {saveLabel}
      </button>
    </div>
  </div>,
    document.body
  );
};

export default UnsavedBar;
