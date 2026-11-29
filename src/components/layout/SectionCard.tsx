import type { ElementType, ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  icon?: ElementType;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

/** Cabecera azul de un bloque de información (título blanco sobre primary). */
export const SectionHeader = ({ icon: Icon, title, description, actions, className }: SectionHeaderProps) => (
  <div className={cn("flex min-h-[48px] items-center justify-between gap-3 bg-primary px-5 py-2.5 text-primary-foreground", className)}>
    <div className="flex min-w-0 items-center gap-3">
      {Icon && (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15">
          <Icon className="h-4 w-4" strokeWidth={1.75} />
        </span>
      )}
      <div className="min-w-0">
        <h2 className="truncate text-sm font-semibold">{title}</h2>
        {description && <p className="truncate text-xs text-primary-foreground/75">{description}</p>}
      </div>
    </div>
    {actions}
  </div>
);

interface SectionCardProps extends SectionHeaderProps {
  children: ReactNode;
  contentClassName?: string;
  cardClassName?: string;
}

/** Tarjeta con cabecera azul y contenido blanco. */
const SectionCard = ({ children, contentClassName, cardClassName, ...header }: SectionCardProps) => (
  <Card className={cn("overflow-hidden rounded-xl", cardClassName)}>
    <SectionHeader {...header} />
    <div className={cn("p-5", contentClassName)}>{children}</div>
  </Card>
);

export default SectionCard;
