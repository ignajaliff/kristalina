import type { ReactNode } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import MobileDrawer from "@/components/MobileDrawer";
import { cn } from "@/lib/utils";
import ServiceChip from "./ServiceChip";

interface PageShellProps {
  title: ReactNode;
  description?: ReactNode;
  /**
   * Páginas internas (registro abierto o formulario): muestra el botón circular de volver
   * y, con `breadcrumb`, la miga de pan sobre el título.
   */
  onBack?: () => void;
  backLabel?: string;
  /** Miga de pan: la primera entrada es la sección (en color del servicio). Ej. ["Prospectos", "Detalle del prospecto"]. */
  breadcrumb?: string[];
  /** Píldora de estado al lado del título. */
  status?: ReactNode;
  /** Botones o información a la derecha del encabezado. */
  actions?: ReactNode;
  /** Contenido a la izquierda del título (en vez del botón de volver). */
  leading?: ReactNode;
  /** Oculta la píldora del servicio en las páginas de lista. */
  hideServiceChip?: boolean;
  /**
   * Una sola pantalla en escritorio: la página no hace scroll y el contenido ocupa el alto
   * disponible (el scroll, si hace falta, es interno a cada tarjeta con `min-h-0 overflow-y-auto`).
   * En celular y tablet la página hace scroll normal.
   */
  fit?: boolean;
  /** Título corto para la barra superior en celular (por defecto, la primera entrada de la miga o el título). */
  mobileTitle?: string;
  /** Clases del contenedor del contenido. */
  className?: string;
  children: ReactNode;
}

/**
 * Estructura común de todas las páginas: título grande y liviano sobre el lienzo
 * (sin barra blanca) y el contenido debajo, con entrada animada.
 */
const PageShell = ({
  title,
  description,
  onBack,
  backLabel = "Volver",
  breadcrumb,
  status,
  actions,
  leading,
  hideServiceChip,
  fit,
  mobileTitle,
  className,
  children,
}: PageShellProps) => {
  const interna = !!onBack || !!breadcrumb;
  const tituloMovil = mobileTitle ?? breadcrumb?.[0] ?? (typeof title === "string" ? title : "");

  return (
    <main className={cn("flex-1 overflow-x-hidden overflow-y-auto", fit && "lg:overflow-y-hidden")}>
      <div className="sticky top-0 z-30 flex h-[60px] items-center gap-2.5 bg-background/85 px-3 backdrop-blur-[14px] lg:hidden">
        <MobileDrawer />
        <span className="truncate text-[15px] font-medium text-foreground">{tituloMovil}</span>
      </div>

      <div className={cn("kr-page mx-auto flex max-w-[1320px] flex-col gap-4 px-4 pb-6 pt-2 md:px-8 lg:pb-7 lg:pt-7", fit && "lg:h-full")}>
        <header className="flex shrink-0 flex-wrap items-end justify-between gap-x-4 gap-y-3 px-0.5 py-1.5">
          <div className={cn("flex min-w-0", interna ? "items-center gap-4" : "flex-col items-start gap-1.5")}>
            {interna && onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label={backLabel}
                title={backLabel}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-card text-foreground shadow-control transition-[transform,box-shadow] duration-200 ease-kr hover:-translate-x-[3px] hover:shadow-control-hover"
              >
                <ArrowLeft className="h-[19px] w-[19px]" strokeWidth={2} />
              </button>
            )}
            {leading}
            {!interna && !hideServiceChip && (
              <span className="mb-1.5">
                <ServiceChip />
              </span>
            )}
            <div className="min-w-0">
              {breadcrumb && breadcrumb.length > 0 && (
                <p className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground">
                  {breadcrumb.map((parte, i) => (
                    <span key={`${parte}-${i}`} className="flex items-center gap-1.5">
                      {i > 0 && <ChevronRight className="h-[13px] w-[13px] text-faint" strokeWidth={2} />}
                      {i === 0 ? (
                        <span className="flex items-center gap-1.5 font-medium text-primary">
                          <span className="bg-brand h-2 w-2 rounded-full" />
                          {parte}
                        </span>
                      ) : (
                        <span>{parte}</span>
                      )}
                    </span>
                  ))}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <h1 className="kr-title min-w-0 break-words">{title}</h1>
                {status}
              </div>
              {description && <p className="mt-1.5 text-sm leading-5 text-muted-foreground">{description}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </header>

        <div className={cn("animate-enter", fit ? "flex flex-col gap-4 lg:min-h-0 lg:flex-1" : "space-y-4", className)}>{children}</div>
      </div>
    </main>
  );
};

export default PageShell;
