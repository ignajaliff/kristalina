import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  icon?: ElementType;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/** Cabecera de un bloque: icono en recuadro con el tinte del servicio, título y descripción. */
export const SectionHeader = ({ icon: Icon, title, description, actions, className }: SectionHeaderProps) => (
  <div className={cn("flex items-center justify-between gap-3", className)}>
    <div className="flex min-w-0 items-center gap-3">
      {Icon && (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
          <Icon className="h-[17px] w-[17px]" strokeWidth={1.75} />
        </span>
      )}
      <div className="min-w-0">
        <h2 className="truncate text-base font-medium leading-5 tracking-[-0.01em] text-foreground">{title}</h2>
        {description && <p className="mt-0.5 truncate text-[12.5px] leading-[17px] text-muted-foreground">{description}</p>}
      </div>
    </div>
    {actions}
  </div>
);

interface SectionCardProps extends SectionHeaderProps {
  children: ReactNode;
  contentClassName?: string;
  cardClassName?: string;
  /** El contenido hace scroll dentro de la tarjeta (para páginas de una sola pantalla). */
  scroll?: boolean;
}

/** Tarjeta blanca de sección. Con `scroll`, el contenido se desplaza dentro de la tarjeta. */
const SectionCard = ({ children, contentClassName, cardClassName, scroll, ...header }: SectionCardProps) => (
  <section className={cn("flex min-w-0 flex-col gap-3 rounded-card bg-card px-[18px] py-4 shadow-card", scroll && "min-h-0 overflow-hidden", cardClassName)}>
    <SectionHeader {...header} className={cn("shrink-0", header.className)} />
    <div className={cn(scroll && "-mx-[18px] min-h-0 flex-1 overflow-y-auto px-[18px]", contentClassName)}>{children}</div>
  </section>
);

export default SectionCard;
