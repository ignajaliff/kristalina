import type { ReactNode } from "react";
import MobileDrawer from "@/components/MobileDrawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

interface PageShellProps {
  title: ReactNode;
  description?: ReactNode;
  /** Contenido a la izquierda del título (ej. botón volver). */
  leading?: ReactNode;
  /** Botones o información a la derecha del encabezado. */
  actions?: ReactNode;
  /** Clases extra para el contenedor del contenido. */
  className?: string;
  children: ReactNode;
}

/**
 * Estructura común de todas las páginas internas: barra superior blanca con el
 * título y un área de contenido con scroll, centrada y con el mismo espaciado.
 */
const PageShell = ({ title, description, leading, actions, className, children }: PageShellProps) => {
  const isMobile = useIsMobile();

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <header className="shrink-0 border-b bg-card">
        <div className="mx-auto flex min-h-[72px] max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {isMobile && <MobileDrawer />}
            {leading}
            <div className="min-w-0">
              <h1 className="truncate text-xl font-semibold tracking-tight text-foreground">{title}</h1>
              {description && <p className="truncate text-sm text-muted-foreground">{description}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto overflow-x-hidden">
        <div className={cn("mx-auto max-w-[1440px] space-y-6 p-4 md:p-8", className)}>{children}</div>
      </main>
    </div>
  );
};

export default PageShell;
