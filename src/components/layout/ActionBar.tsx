import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ActionBarProps {
  onBack: () => void;
  backLabel?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Botones a la derecha (ej. Cancelar / Guardar). */
  actions?: ReactNode;
}

/** Tarjeta superior fija de las páginas de detalle: volver a la izquierda, acciones a la derecha. */
const ActionBar = ({ onBack, backLabel = "Volver", title, subtitle, actions }: ActionBarProps) => (
  <div className="sticky top-0 z-20 -mx-1 bg-background px-1 pb-1 pt-1">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 shadow-sm">
      <div className="flex min-w-0 items-center gap-3">
        <Button type="button" variant="outline" size="sm" onClick={onBack} className="shrink-0 gap-1.5">
          <ArrowLeft className="h-4 w-4" />
          {backLabel}
        </Button>
        <div className="min-w-0 border-l pl-3">
          <p className="truncate text-base font-semibold text-foreground">{title}</p>
          {subtitle && <div className="truncate text-sm text-muted-foreground">{subtitle}</div>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  </div>
);

export default ActionBar;
