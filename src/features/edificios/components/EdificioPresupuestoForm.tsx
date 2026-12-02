import { Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { EdificioInfoForm, PresupuestoForm } from "../hooks/useEdificioInfoForm";

const labelClass = "text-[12.5px] font-medium leading-4 text-subtle";
const fieldClass = "h-[38px] rounded-[11px] px-3";

type CampoTexto = Exclude<keyof PresupuestoForm, "torre_enfriamiento" | "moneda" | "metodo_cobro" | "dia_pago">;

const avisoCambioMetodo = (metodo: string) =>
  metodo === "Emisión de Factura"
    ? "Al guardar, los pagos pendientes pasan a emisión de factura: cada mes, incluido el primero si no está pagado, pide emitir la factura antes de confirmar el pago. Desde el mes 2 vencen el día 1."
    : "Al guardar, los pagos pendientes pasan a inmediato: desde el mes 2 vencen el día que indiques y se confirman sin emitir factura.";

/** Campos editables del presupuesto y del contrato (los mismos que tenía la edición anterior). */
const EdificioPresupuestoForm = ({ form }: { form: EdificioInfoForm }) => {
  const campo = (k: CampoTexto, label: string, type = "number") => (
    <div className="flex min-w-0 flex-col gap-[5px]" key={k}>
      <Label htmlFor={`presupuesto-${k}`} className={labelClass}>{label}</Label>
      <Input
        id={`presupuesto-${k}`}
        type={type}
        value={form.presupuesto[k]}
        onChange={(e) => form.setPresupuestoCampo(k, e.target.value)}
        className={fieldClass}
      />
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-x-3 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-4">
      <div className="flex min-w-0 flex-col gap-[5px]">
        <Label htmlFor="presupuesto-moneda" className={labelClass}>Moneda</Label>
        <Select value={form.presupuesto.moneda} onValueChange={(v) => form.setPresupuestoCampo("moneda", v)}>
          <SelectTrigger id="presupuesto-moneda" className={fieldClass}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="Pesos">Pesos (CLP)</SelectItem>
            <SelectItem value="UF">UF</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {campo("presupuesto_total_deptos", "Presupuesto total")}
      {campo("descuento_porcentaje", "Descuento (%)")}
      {campo("precio_instalacion", "Precio instalación")}
      {campo("anos_contrato", "Años de contrato")}
      {campo("monto_renting", "Renting mensual")}
      {campo("matriz_principal", "Matriz principal")}
      {campo("recirculacion", "Recirculación")}
      <div className="flex min-w-0 flex-col gap-[5px]">
        <Label htmlFor="presupuesto-metodo" className={labelClass}>Método de cobro</Label>
        <Select value={form.presupuesto.metodo_cobro} onValueChange={(v) => form.setPresupuestoCampo("metodo_cobro", v)}>
          <SelectTrigger id="presupuesto-metodo" className={fieldClass}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="Inmediato">Inmediato</SelectItem>
            <SelectItem value="Emisión de Factura">Emisión de factura</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {form.pideDiaPago && (
        <div className="flex min-w-0 flex-col gap-[5px]">
          <Label htmlFor="presupuesto-dia-pago" className={form.faltaDiaPago ? `${labelClass} text-destructive` : labelClass}>
            Día de pago (1 a 31)<span className="text-destructive"> *</span>
          </Label>
          <Input
            id="presupuesto-dia-pago"
            type="number"
            min={1}
            max={31}
            inputMode="numeric"
            placeholder="5"
            value={form.presupuesto.dia_pago}
            onChange={(e) => form.setPresupuestoCampo("dia_pago", e.target.value)}
            className={form.faltaDiaPago ? `${fieldClass} border-destructive` : fieldClass}
          />
        </div>
      )}
      {campo("fecha_contrato_firmado", "Fecha firma", "date")}
      {campo("fecha_instalacion_equipos", "Fecha instalación", "date")}
      <div className="flex min-w-0 flex-col gap-[5px]">
        <Label htmlFor="presupuesto-torre" className={labelClass}>Torre de enfriamiento</Label>
        <div className="flex h-[38px] items-center gap-2.5">
          <Switch id="presupuesto-torre" checked={form.presupuesto.torre_enfriamiento} onCheckedChange={(v) => form.setPresupuestoCampo("torre_enfriamiento", v)} />
          <span className="text-sm text-subtle">{form.presupuesto.torre_enfriamiento ? "Sí" : "No"}</span>
        </div>
      </div>
      {form.cambiaMetodo && (
        <p className="col-span-full flex animate-fade-in gap-[9px] rounded-xl bg-muted px-[11px] py-[9px] text-pretty text-[12.5px] leading-[17px] text-subtle">
          <Info className="mt-px h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={1.75} />
          {avisoCambioMetodo(form.presupuesto.metodo_cobro)}
        </p>
      )}
    </div>
  );
};

export default EdificioPresupuestoForm;
