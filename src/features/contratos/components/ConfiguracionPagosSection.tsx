import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fieldLabelClass } from "@/components/layout/styles";
import type { ConfiguracionPagosValue, MetodoCobro } from "../pagos";

interface ConfiguracionPagosSectionProps {
  value: ConfiguracionPagosValue;
  onChange: (value: ConfiguracionPagosValue) => void;
  disabled?: boolean;
}

/** Calendario de facturación que se pide al completar la instalación (antes era un popup). */
const ConfiguracionPagosSection = ({ value, onChange, disabled }: ConfiguracionPagosSectionProps) => (
  <div className="space-y-4">
    <p className="text-sm text-muted-foreground">
      Los equipos han sido instalados. Configura el calendario de facturación para este edificio.
    </p>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor="pagos-primera-factura" className={fieldLabelClass}>¿Cuándo será la primera facturación?</Label>
        <Input
          id="pagos-primera-factura"
          type="date"
          className="h-9"
          disabled={disabled}
          value={value.fechaPrimeraFactura}
          onChange={(e) => onChange({ ...value, fechaPrimeraFactura: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="pagos-metodo" className={fieldLabelClass}>Método de cobro</Label>
        <Select value={value.metodoCobro} onValueChange={(v) => onChange({ ...value, metodoCobro: v as MetodoCobro })} disabled={disabled}>
          <SelectTrigger id="pagos-metodo" className="h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Inmediato">Inmediato</SelectItem>
            <SelectItem value="Emisión de Factura">Emisión de Factura</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>

    <p className="rounded-lg bg-muted/50 px-3 py-2.5 text-xs text-muted-foreground">
      {value.metodoCobro === "Inmediato"
        ? "Un paso por mes: confirmar el pago. El primero vence en la fecha indicada arriba y los siguientes el día del mes que se elija abajo."
        : "Dos pasos por mes: emitir la factura (se habilita el día 28 del mes anterior y se envía por email al cliente) y luego confirmar el pago. Los pagos vencen el día 1 de cada mes; el primero funciona como pago inmediato. El equipo recibe recordatorios por email el 28 y el 1."}
    </p>

    {value.metodoCobro === "Inmediato" && (
      <div className="space-y-1.5">
        <Label htmlFor="pagos-dia" className={fieldLabelClass}>Día de pago</Label>
        <Input
          id="pagos-dia"
          type="number"
          min={1}
          max={31}
          placeholder="Ej: 15"
          className="h-9 sm:max-w-[calc(50%-0.5rem)]"
          disabled={disabled}
          value={value.diaPago}
          onChange={(e) => onChange({ ...value, diaPago: e.target.value })}
        />
        <p className="text-xs text-muted-foreground">
          Día del mes en que cada pago se habilita para marcar como pagado (1 a 31). Si el mes no tiene ese día, se usa el último día del mes.
        </p>
      </div>
    )}
  </div>
);

export default ConfiguracionPagosSection;
