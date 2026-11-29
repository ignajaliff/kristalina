import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { fieldLabelClass } from "@/components/layout/styles";
import { cn } from "@/lib/utils";
import type { DatosPresupuesto } from "../types";

interface DatosPresupuestoFieldsProps {
  datos: DatosPresupuesto;
  onChange: (field: keyof DatosPresupuesto, value: string | number | boolean) => void;
  /** Columnas en pantallas grandes (el diálogo usa 2, la página 3). */
  columns?: 2 | 3;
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

/** Campos comerciales del presupuesto (moneda, montos, equipos). */
const DatosPresupuestoFields = ({ datos, onChange, columns = 2 }: DatosPresupuestoFieldsProps) => (
  <div className="space-y-4">
    <div className="space-y-2">
      <Label className={fieldLabelClass}>Moneda</Label>
      <RadioGroup value={datos.moneda} onValueChange={(v) => onChange("moneda", v)} className="flex gap-6">
        <div className="flex items-center gap-2">
          <RadioGroupItem value="Pesos" id="moneda-pesos" />
          <Label htmlFor="moneda-pesos" className="cursor-pointer font-normal">Pesos (CLP)</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="UF" id="moneda-uf" />
          <Label htmlFor="moneda-uf" className="cursor-pointer font-normal">UF</Label>
        </div>
      </RadioGroup>
    </div>

    <div className={cn("grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2", columns === 3 && "lg:grid-cols-3")}>
      {NUMERIC_FIELDS.map(({ field, label, required, integer, min }) => (
        <div key={field} className="space-y-1.5">
          <Label htmlFor={`presupuesto-${field}`} className={fieldLabelClass}>
            {label}
            {required && <span className="text-destructive"> *</span>}
          </Label>
          <Input
            id={`presupuesto-${field}`}
            className="h-9"
            type="number"
            min={min ?? 0}
            placeholder={String(min ?? 0)}
            value={datos[field] || ""}
            onChange={(e) => {
              const parsed = integer ? parseInt(e.target.value) : parseFloat(e.target.value);
              onChange(field, Number.isNaN(parsed) ? (min ?? 0) : parsed);
            }}
          />
        </div>
      ))}
    </div>

    <div className="flex items-center justify-between gap-4 rounded-lg bg-muted/50 px-4 py-3">
      <div>
        <Label htmlFor="presupuesto-torre" className="text-sm font-medium text-foreground">Torre de enfriamiento</Label>
        <p className="text-xs text-muted-foreground">Indica si la instalación incluye torre de enfriamiento.</p>
      </div>
      <Switch id="presupuesto-torre" checked={datos.torre_enfriamiento} onCheckedChange={(c) => onChange("torre_enfriamiento", c)} />
    </div>
  </div>
);

export default DatosPresupuestoFields;
