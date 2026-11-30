import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import OpcionRadio from "@/features/prospectos/components/OpcionRadio";
import { cn } from "@/lib/utils";
import type { DatosPresupuesto } from "../types";

interface DatosPresupuestoFieldsProps {
  datos: DatosPresupuesto;
  onChange: (field: keyof DatosPresupuesto, value: string | number | boolean) => void;
  /** Columnas en pantallas grandes. */
  columns?: 2 | 3;
  /** Marca en rojo los campos obligatorios sin completar (después de intentar crear). */
  mostrarFaltantes?: boolean;
}

type NumericField = Exclude<keyof DatosPresupuesto, "moneda" | "torre_enfriamiento">;

const NUMERIC_FIELDS: { field: NumericField; label: string; required?: boolean; integer?: boolean; min?: number }[] = [
  { field: "presupuesto_total_deptos", label: "Presupuesto total deptos", required: true },
  { field: "descuento_porcentaje", label: "Descuento %" },
  { field: "precio_instalacion", label: "Precio instalación", required: true },
  { field: "anos_contrato", label: "Años de contrato", required: true, integer: true },
  { field: "matriz_principal", label: "Matriz principal", required: true, integer: true, min: 1 },
  { field: "recirculacion", label: "Recirculación", required: true, integer: true, min: 1 },
];

const MONEDAS: { value: DatosPresupuesto["moneda"]; label: string }[] = [
  { value: "Pesos", label: "Pesos (CLP)" },
  { value: "UF", label: "UF" },
];

const labelClass = "text-[12.5px] font-medium leading-[17px] text-subtle";

/** Campos comerciales del presupuesto (moneda, montos, equipos). */
const DatosPresupuestoFields = ({ datos, onChange, columns = 2, mostrarFaltantes }: DatosPresupuestoFieldsProps) => (
  <div className="flex flex-col gap-3.5">
    <div className="flex flex-col gap-2">
      <span id="presupuesto-moneda" className={labelClass}>
        Moneda
      </span>
      <div role="radiogroup" aria-labelledby="presupuesto-moneda" className="flex flex-wrap gap-2">
        {MONEDAS.map((m) => (
          <OpcionRadio key={m.value} activa={datos.moneda === m.value} onSelect={() => onChange("moneda", m.value)} className="h-10 px-3.5">
            {m.label}
          </OpcionRadio>
        ))}
      </div>
    </div>

    <div className={cn("grid grid-cols-1 gap-3.5 sm:grid-cols-2", columns === 3 && "min-[1380px]:grid-cols-3")}>
      {NUMERIC_FIELDS.map(({ field, label, required, integer, min }) => {
        const falta = !!mostrarFaltantes && !!required && !(datos[field] >= (min ?? 0) && datos[field] > 0);
        return (
          <div key={field} className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor={`presupuesto-${field}`} className={cn(labelClass, falta && "text-destructive")}>
              {label}
              {required && <span className="text-destructive"> *</span>}
            </Label>
            <Input
              id={`presupuesto-${field}`}
              className={cn("h-[38px] rounded-[11px] px-3 tabular-nums", falta && "border-state-overdue")}
              type="number"
              min={min ?? 0}
              placeholder={String(min ?? 0)}
              aria-invalid={falta || undefined}
              value={datos[field] || ""}
              onChange={(e) => {
                const parsed = integer ? parseInt(e.target.value) : parseFloat(e.target.value);
                onChange(field, Number.isNaN(parsed) ? (min ?? 0) : parsed);
              }}
            />
          </div>
        );
      })}
    </div>

    <div className="flex items-center justify-between gap-4 rounded-2xl bg-muted px-3.5 py-3">
      <div>
        <Label htmlFor="presupuesto-torre" className="text-sm font-medium text-foreground">
          Torre de enfriamiento
        </Label>
        <p className="mt-0.5 text-[12.5px] text-muted-foreground">Indica si la instalación incluye torre de enfriamiento.</p>
      </div>
      <Switch id="presupuesto-torre" checked={datos.torre_enfriamiento} onCheckedChange={(c) => onChange("torre_enfriamiento", c)} />
    </div>
  </div>
);

export default DatosPresupuestoFields;
