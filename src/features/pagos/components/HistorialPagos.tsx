import { cn } from "@/lib/utils";
import { computeEstado } from "../estado";
import { CLAVE_UI, estadoUi } from "../estadoUi";
import { formatFechaCorta } from "../format";
import { pagosOrdenados } from "../resumenMes";
import type { GestionItem } from "../types";

const VENTANA = 12;

interface HistorialPagosProps {
  item: GestionItem;
  /** Mes a destacar (el próximo pago pendiente). */
  mesActual?: number;
}

/** Historial de 12 meses del edificio: una tarjetita por pago, con su fecha y estado real. */
const HistorialPagos = ({ item, mesActual }: HistorialPagosProps) => {
  const pagos = pagosOrdenados(item);
  if (pagos.length === 0) return <p className="text-sm text-muted-foreground">Este edificio todavía no tiene pagos generados.</p>;

  // Ventana de 12 meses que incluye el pago destacado: hasta 8 anteriores y los siguientes.
  const idx = Math.max(0, pagos.findIndex((p) => p.mes === mesActual));
  const inicio = Math.max(0, Math.min(idx - 8, pagos.length - VENTANA));
  const visibles = pagos.slice(inicio, inicio + VENTANA);

  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))] gap-1.5">
      {visibles.map((p) => {
        const estado = computeEstado(p, item.metodo_cobro);
        const { clave, label } = estadoUi(estado);
        const ui = clave ? CLAVE_UI[clave] : null;
        const actual = p.mes === mesActual;
        return (
          <li
            key={p.mes}
            title={label}
            className={cn(
              "flex flex-col gap-[3px] rounded-xl px-2.5 py-2",
              actual ? "bg-accent shadow-[inset_0_0_0_1px_hsl(var(--primary))]" : "bg-card shadow-[inset_0_0_0_1px_hsl(var(--line))]"
            )}
          >
            <span className="text-xs text-muted-foreground">Mes {p.mes}</span>
            <span className="whitespace-nowrap text-[13px] font-medium text-foreground">{formatFechaCorta(p.fecha_pago, false)}</span>
            <span className={cn("flex items-center gap-[5px] text-[11.5px]", ui?.text ?? "text-subtle")}>
              <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", ui?.dot ?? "bg-faint")} />
              <span className="truncate">{p.pagado ? "Pagado" : clave === "over" ? "Por cobrar" : label}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
};

export default HistorialPagos;
