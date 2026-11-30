import type { ReactNode } from "react";
import Modal from "./Modal";

interface PreviewDialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  /** Línea bajo el título, p. ej. "Para: admin@edificio.cl". */
  recipient?: ReactNode;
  subject?: ReactNode;
  /** HTML completo del email: se muestra en un iframe aislado. */
  html?: string;
  /** Contenido propio en vez de `html`. */
  children?: ReactNode;
  footnote?: ReactNode;
}

/** Vista previa de un email en una ventana (nunca desplegada hacia abajo en la página). */
const PreviewDialog = ({ open, onClose, title = "Mensaje que se envía", recipient, subject, html, children, footnote }: PreviewDialogProps) => (
  <Modal open={open} onClose={onClose} title={title} description={recipient} className="max-w-[640px]">
    <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-[22px] pb-5">
      {subject && (
        <p className="shrink-0 rounded-xl bg-muted px-3.5 py-2.5 text-[13px] text-muted-foreground">
          <span className="font-medium text-foreground">Asunto:</span> {subject}
        </p>
      )}
      {html !== undefined ? (
        <iframe title={title} srcDoc={html} sandbox="" className="h-[460px] w-full shrink-0 rounded-[18px] bg-muted shadow-[0_0_0_1px_hsl(var(--border))]" />
      ) : (
        children
      )}
      {footnote && <p className="shrink-0 text-[12.5px] text-faint">{footnote}</p>}
    </div>
  </Modal>
);

export default PreviewDialog;
