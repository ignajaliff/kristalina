import type { ElementType, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageStateProps {
  /** "loading" muestra el giro; el resto, un mensaje centrado. */
  variant?: "loading" | "empty" | "error";
  icon?: ElementType;
  title?: ReactNode;
  description?: ReactNode;
  /** Botón u otra acción bajo el mensaje. */
  action?: ReactNode;
  className?: string;
}

/** Estado de carga, vacío o error de una página o tarjeta, con el mismo aspecto en todo el sistema. */
const PageState = ({ variant = "empty", icon: Icon, title, description, action, className }: PageStateProps) => {
  if (variant === "loading") {
    return (
      <div role="status" className={cn("flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground", className)}>
        <Loader2 className="h-4 w-4 animate-spin" />
        {title ?? "Cargando..."}
      </div>
    );
  }
  return (
    <div className={cn("rounded-card bg-card px-6 py-16 text-center shadow-card", className)} role={variant === "error" ? "alert" : undefined}>
      {Icon && (
        <div className={cn("mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full", variant === "error" ? "bg-destructive-soft text-destructive" : "bg-accent text-primary")}>
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </div>
      )}
      {title && <h3 className={cn("text-base font-medium", variant === "error" ? "text-destructive" : "text-foreground")}>{title}</h3>}
      {description && <p className="mx-auto mt-1 max-w-md text-pretty text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
};

export default PageState;
