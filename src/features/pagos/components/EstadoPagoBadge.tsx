import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const CLASES: Record<string, string> = {
  "Mes pagado": "bg-success/10 text-success border-success/20 hover:bg-success/10",
  "En fecha/No pagado": "bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/10",
  "No en fecha": "bg-info/10 text-info border-info/20 hover:bg-info/10",
  "Factura no Emitida": "bg-warning/10 text-warning border-warning/30 hover:bg-warning/10",
  "Factura Emitida": "bg-accent text-primary border-primary/20 hover:bg-accent",
  "Sin pago": "bg-muted text-muted-foreground border-border hover:bg-muted",
};

/** Badge del estado de pago (mismos colores en la lista y en las páginas de pago). */
const EstadoPagoBadge = ({ estado }: { estado: string }) =>
  CLASES[estado] ? (
    <Badge className={cn("font-medium text-xs", CLASES[estado])}>{estado}</Badge>
  ) : (
    <Badge variant="secondary" className="font-medium text-xs">{estado}</Badge>
  );

export default EstadoPagoBadge;
