import { CalendarClock, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import SectionCard from "@/components/layout/SectionCard";
import { cn } from "@/lib/utils";
import type { ConfiguracionPagosValue, MetodoCobro } from "../pagos";

const METODOS: { value: MetodoCobro; titulo: string; info: string }[] = [
  {
    value: "Inmediato",
    titulo: "Inmediato",
    info: "Un paso por mes: confirmar el pago. El mes 1 se cobra en la fecha de la primera factura. Desde el mes 2, cada pago vence el día que elijas de cada mes; llegada la fecha queda «En fecha / No pagado» hasta que se confirme.",
  },
  {
    value: "Emisión de Factura",
    titulo: "Emisión de factura",
    info: "Dos pasos por mes: emitir la factura y luego confirmar el pago. Rige desde el mes 1: la primera factura se emite antes de confirmar su pago. Desde el mes 2 los pagos vencen el día 1. La emisión de cada mes se abre el día 28 del mes anterior y ahí sale el recordatorio por email (también el día 1).",
  },
];

interface MetodoCobroCardProps {
  value: ConfiguracionPagosValue;
  onChange: (value: ConfiguracionPagosValue) => void;
  disabled?: boolean;
  /** Marca en rojo lo que falta (después de intentar confirmar). */
  mostrarFaltantes?: boolean;
  className?: string;
}

const campo = "h-10 rounded-[11px]";
const etiqueta = (falta: boolean) => cn("text-[12.5px] font-medium", falta ? "text-destructive" : "text-subtle");

/** "Cómo se cobra": fecha de la primera factura, método de cobro en dos tarjetas y día de pago. */
const MetodoCobroCard = ({ value, onChange, disabled, mostrarFaltantes, className }: MetodoCobroCardProps) => {
  const dia = parseInt(value.diaPago);
  const faltaFecha = !!mostrarFaltantes && !value.fechaPrimeraFactura;
  const faltaDia = !!mostrarFaltantes && !(dia >= 1 && dia <= 31);

  return (
    <SectionCard icon={CalendarClock} title="Cómo se cobra" description="Primera factura y método de cobro del edificio" scroll cardClassName={className} contentClassName="flex flex-col gap-3">
      <label className="flex max-w-60 flex-col gap-1.5">
        <span className={etiqueta(faltaFecha)}>
          Fecha de la primera factura<span className="text-destructive"> *</span>
        </span>
        <Input
          type="date"
          className={cn(campo, faltaFecha && "border-destructive")}
          disabled={disabled}
          value={value.fechaPrimeraFactura}
          onChange={(e) => onChange({ ...value, fechaPrimeraFactura: e.target.value })}
        />
      </label>

      <div className="flex flex-col gap-2">
        <span className={etiqueta(false)} id="metodo-cobro-label">
          Método de cobro<span className="text-destructive"> *</span>
        </span>
        <div role="radiogroup" aria-labelledby="metodo-cobro-label" className="grid gap-2.5 md:grid-cols-2">
          {METODOS.map((m) => {
            const on = value.metodoCobro === m.value;
            return (
              <button
                key={m.value}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={disabled}
                onClick={() => onChange({ ...value, metodoCobro: m.value })}
                className={cn(
                  "flex flex-col gap-2 rounded-2xl p-3 text-left transition-[background-color,box-shadow] duration-200",
                  on ? "bg-accent shadow-[0_0_0_1.5px_hsl(var(--primary))]" : "bg-card shadow-[0_0_0_1px_hsl(var(--border))]"
                )}
              >
                <span className="flex items-center gap-2.5 text-[15px] font-medium text-foreground">
                  <span className={cn("h-[18px] w-[18px] shrink-0 rounded-full bg-card transition-[border] duration-200", on ? "border-[5px] border-primary" : "border-[1.5px] border-[hsl(var(--chart-5))]")} />
                  {m.titulo}
                </span>
                <span className={cn("flex gap-[9px] rounded-xl px-[11px] py-[9px] text-pretty text-[12.5px] leading-[17px] text-subtle", on ? "bg-card" : "bg-muted")}>
                  <Info className="mt-px h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={1.75} />
                  {m.info}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {value.metodoCobro === "Inmediato" && (
        <label className="flex animate-fade-in flex-col gap-1.5">
          <span className={etiqueta(faltaDia)}>
            Día de pago de cada mes (1 a 31)<span className="text-destructive"> *</span>
          </span>
          <span className="flex items-center gap-3.5">
            <Input
              type="number"
              min={1}
              max={31}
              inputMode="numeric"
              placeholder="5"
              className={cn(campo, "w-[140px] shrink-0", faltaDia && "border-destructive")}
              disabled={disabled}
              value={value.diaPago}
              onChange={(e) => onChange({ ...value, diaPago: e.target.value })}
            />
            <span className="text-pretty text-[12.5px] leading-[17px] text-muted-foreground">
              Día en que cada pago se habilita para marcar como pagado. Si un mes tiene menos días, se usa el último día del mes.
            </span>
          </span>
        </label>
      )}
    </SectionCard>
  );
};

export default MetodoCobroCard;
