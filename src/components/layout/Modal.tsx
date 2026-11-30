import type { ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Título accesible (se muestra salvo que `hideHeader`). */
  title: string;
  description?: ReactNode;
  /** Sin cabecera visible: el contenido dibuja la suya (el título queda solo para lectores de pantalla). */
  hideHeader?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Ventana del rediseño: velo azul noche con desenfoque y tarjeta de radio 26.
 * El sistema solo la usa en dos casos: aviso al salir con cambios (`ExitDialog`)
 * y vistas previas de email (`PreviewDialog`). Todo lo demás son páginas con ruta.
 */
const Modal = ({ open, onClose, title, description, hideHeader, className, children }: ModalProps) => (
  <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && onClose()}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 animate-fade-in bg-foreground/40 backdrop-blur-[4px]" />
      <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-5">
        <DialogPrimitive.Content
          className={cn(
            "pointer-events-auto relative flex max-h-full w-full max-w-[560px] animate-pop flex-col overflow-hidden rounded-modal bg-card shadow-modal focus:outline-none",
            className
          )}
        >
          {hideHeader ? (
            <>
              <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
              <DialogPrimitive.Description className="sr-only">{description ?? title}</DialogPrimitive.Description>
            </>
          ) : (
            <div className="flex shrink-0 items-center justify-between gap-3 pb-3.5 pl-[22px] pr-[18px] pt-[18px]">
              <div className="min-w-0">
                <DialogPrimitive.Title className="text-lg font-medium tracking-[-0.015em] text-foreground">{title}</DialogPrimitive.Title>
                <DialogPrimitive.Description className={cn("mt-0.5 text-[13px] text-muted-foreground", !description && "sr-only")}>
                  {description ?? title}
                </DialogPrimitive.Description>
              </div>
              <DialogPrimitive.Close
                aria-label="Cerrar"
                className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-secondary text-subtle transition-colors hover:bg-border hover:text-foreground"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </DialogPrimitive.Close>
            </div>
          )}
          {children}
        </DialogPrimitive.Content>
      </div>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
);

export default Modal;
