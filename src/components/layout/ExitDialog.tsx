import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Modal from "./Modal";

interface ExitDialogProps {
  open: boolean;
  /** "Seguir editando". */
  onClose: () => void;
  title?: string;
  description: string;
  /** Si se pasa, muestra el botón principal ("Guardar y salir"). */
  onSave?: () => void;
  saveLabel?: string;
  saving?: boolean;
  onDiscard: () => void;
  discardLabel?: string;
}

/** Popup al salir con cambios: Guardar y salir / Descartar / Seguir editando. */
const ExitDialog = ({
  open,
  onClose,
  title = "¿Guardar los cambios?",
  description,
  onSave,
  saveLabel = "Guardar y salir",
  saving,
  onDiscard,
  discardLabel = "Descartar cambios",
}: ExitDialogProps) => (
  <Modal open={open} onClose={onClose} title={title} description={description} hideHeader className="max-w-[420px] px-6 pb-5 pt-[26px]">
    <span className="mb-4 flex h-[46px] w-[46px] items-center justify-center rounded-full bg-warning-soft text-warning">
      <AlertTriangle className="h-5 w-5" strokeWidth={1.75} />
    </span>
    <h2 className="text-[22px] font-medium leading-[1.2] tracking-[-0.02em] text-foreground">{title}</h2>
    <p className="mt-2 text-pretty text-sm leading-[21px] text-muted-foreground">{description}</p>
    <div className="mt-[22px] flex flex-col gap-2">
      {onSave && (
        <Button type="button" size="lg" onClick={onSave} disabled={saving} className="shadow-glow-sm">
          {saving && <Loader2 className="animate-spin" />}
          {saveLabel}
        </Button>
      )}
      <Button type="button" size="lg" variant="destructive-outline" onClick={onDiscard} disabled={saving}>
        {discardLabel}
      </Button>
      <Button type="button" variant="ghost" onClick={onClose} disabled={saving} className="h-[42px] rounded-[14px] hover:bg-transparent">
        Seguir editando
      </Button>
    </div>
  </Modal>
);

export default ExitDialog;
