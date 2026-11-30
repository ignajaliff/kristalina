import { ArrowRight } from "lucide-react";
import EstadoPagoBadge from "./EstadoPagoBadge";

interface EstadoTransicionProps {
  label?: string;
  estado: string;
  /** Estado al que pasa el pago si se confirma la acción. */
  estadoFinal?: string;
}

/** Pie de la tarjeta lateral: estado actual del pago y, si corresponde, a cuál pasa. */
const EstadoTransicion = ({ label = "Estado", estado, estadoFinal }: EstadoTransicionProps) => (
  <div className="mt-auto flex items-center justify-between gap-2.5 border-t border-line pt-3">
    <span className="text-[12.5px] font-medium text-muted-foreground">{label}</span>
    <div className="flex flex-wrap items-center justify-end gap-2">
      <EstadoPagoBadge estado={estado} plain />
      {estadoFinal && (
        <>
          <ArrowRight className="h-3.5 w-3.5 text-faint" strokeWidth={2} aria-label="pasa a" />
          <EstadoPagoBadge estado={estadoFinal} plain />
        </>
      )}
    </div>
  </div>
);

export default EstadoTransicion;
