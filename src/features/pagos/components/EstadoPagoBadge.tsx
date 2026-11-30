import StatusPill from "@/components/layout/StatusPill";
import { estadoUi } from "../estadoUi";

interface EstadoPagoBadgeProps {
  estado: string;
  size?: "sm" | "md";
  /** Sin punto de color (píldoras chicas dentro de tarjetas). */
  plain?: boolean;
}

/** Píldora del estado de pago (mismos colores en la lista y en las páginas de pago). */
const EstadoPagoBadge = ({ estado, size = "sm", plain }: EstadoPagoBadgeProps) => {
  const { tone, label } = estadoUi(estado);
  return (
    <StatusPill tone={tone} size={size} dot={!plain}>
      {label}
    </StatusPill>
  );
};

export default EstadoPagoBadge;
