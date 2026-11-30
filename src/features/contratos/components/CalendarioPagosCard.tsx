import { CalendarDays } from "lucide-react";
import SectionCard from "@/components/layout/SectionCard";
import { cn } from "@/lib/utils";
import { formatFecha } from "@/features/presupuestos/registro";
import { generatePagosJson, type ConfiguracionPagosValue } from "../pagos";

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const VISIBLES = 6;

interface CalendarioPagosCardProps {
  value: ConfiguracionPagosValue;
  montoRenting: number;
  duracionMeses: number;
  className?: string;
}

/**
 * Calendario en vivo: los primeros 6 pagos y cuántos quedan. Usa `generatePagosJson`,
 * la misma función que genera los pagos al confirmar.
 */
const CalendarioPagosCard = ({ value, montoRenting, duracionMeses, className }: CalendarioPagosCardProps) => {
  const dia = parseInt(value.diaPago);
  const pagos = value.fechaPrimeraFactura
    ? generatePagosJson(value.fechaPrimeraFactura, value.metodoCobro, montoRenting, duracionMeses, dia >= 1 && dia <= 31 ? dia : undefined)
    : [];
  const restantes = pagos.length - VISIBLES;

  const etiqueta = (i: number, fechaPago: string) => {
    if (i === 0) return "Primera factura";
    if (value.metodoCobro !== "Emisión de Factura") return "Vence este día";
    const fecha = new Date(`${fechaPago}T12:00:00`);
    const anterior = new Date(fecha.getFullYear(), fecha.getMonth() - 1, 28);
    return `Factura desde el 28 ${MESES[anterior.getMonth()]}`;
  };

  return (
    <SectionCard
      icon={CalendarDays}
      title="Calendario de pagos"
      description={`${duracionMeses} pagos mensuales · ${value.metodoCobro === "Inmediato" ? "Inmediato" : "Emisión de factura"}`}
      scroll
      cardClassName={cn("[&>div:first-child_span]:bg-rail [&>div:first-child_span]:text-subtle", className)}
      contentClassName="flex flex-col gap-3"
    >
      {pagos.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-2xl bg-muted p-6 text-center text-[13.5px] leading-5 text-muted-foreground lg:min-h-40">
          Elige la fecha de la primera factura para ver cómo quedan los pagos.
        </div>
      ) : (
        <>
          <ol className="flex flex-col">
            {pagos.slice(0, VISIBLES).map((pago, i) => (
              <li key={pago.mes} className="flex animate-fade-in items-center gap-3 border-t border-line py-[9px]">
                <span className="w-14 shrink-0 text-[12.5px] text-muted-foreground">Mes {pago.mes}</span>
                <span className="flex-1 text-sm font-medium tabular-nums text-foreground">{formatFecha(pago.fecha_pago)}</span>
                <span className={cn("whitespace-nowrap rounded-full px-[9px] py-[3px] text-xs", i === 0 ? "bg-accent text-primary" : "bg-rail text-subtle")}>
                  {etiqueta(i, pago.fecha_pago)}
                </span>
              </li>
            ))}
          </ol>
          {restantes > 0 && (
            <p className="pt-1 text-[13px] text-muted-foreground">
              … y {restantes} pagos más, hasta el {formatFecha(pagos[pagos.length - 1].fecha_pago)}.
            </p>
          )}
        </>
      )}
    </SectionCard>
  );
};

export default CalendarioPagosCard;
