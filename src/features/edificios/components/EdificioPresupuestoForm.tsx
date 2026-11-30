import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { EdificioInfoForm, PresupuestoForm } from "../hooks/useEdificioInfoForm";

const labelClass = "text-[12.5px] font-medium leading-4 text-subtle";
const fieldClass = "h-[38px] rounded-[11px] px-3";

type CampoTexto = Exclude<keyof PresupuestoForm, "torre_enfriamiento" | "moneda" | "metodo_cobro">;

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
      {campo("fecha_contrato_firmado", "Fecha firma", "date")}
      {campo("fecha_instalacion_equipos", "Fecha instalación", "date")}
      <div className="flex min-w-0 flex-col gap-[5px]">
        <Label htmlFor="presupuesto-torre" className={labelClass}>Torre de enfriamiento</Label>
        <div className="flex h-[38px] items-center gap-2.5">
          <Switch id="presupuesto-torre" checked={form.presupuesto.torre_enfriamiento} onCheckedChange={(v) => form.setPresupuestoCampo("torre_enfriamiento", v)} />
          <span className="text-sm text-subtle">{form.presupuesto.torre_enfriamiento ? "Sí" : "No"}</span>
        </div>
      </div>
    </div>
  );
};

export default EdificioPresupuestoForm;
