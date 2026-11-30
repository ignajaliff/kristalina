import { useFieldArray, type Control } from "react-hook-form";
import { Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import CapturaField, { capturaInputClass } from "./CapturaField";
import type { CapturaValues } from "./schema";

/** Paso 2: administrador que recibe el presupuesto y los AT adicionales. */
const StepAdministrador = ({ control }: { control: Control<CapturaValues> }) => {
  const { fields, append, remove } = useFieldArray({ control, name: "additionalATs" });

  return (
    <div className="flex flex-col gap-[26px]">
      <div className="grid grid-cols-1 gap-x-5 gap-y-[18px] md:grid-cols-2">
        <CapturaField control={control} name="adminName" label="Nombre del administrador">
          {(field) => <Input placeholder="Nombre completo" className={capturaInputClass} {...field} />}
        </CapturaField>
        <CapturaField control={control} name="adminEmail" label="Correo del administrador">
          {(field) => <Input type="email" placeholder="correo@ejemplo.com" className={capturaInputClass} {...field} />}
        </CapturaField>
        <CapturaField control={control} name="managementCompany" label="Empresa administradora">
          {(field) => <Input placeholder="Nombre de la empresa" className={capturaInputClass} {...field} />}
        </CapturaField>
      </div>

      <div className="flex flex-col gap-3">
        {fields.map((item, index) => (
          <div key={item.id} className="relative grid grid-cols-1 gap-x-5 gap-y-3.5 rounded-2xl border border-line bg-muted p-4 pr-[52px] md:grid-cols-2 md:pr-14">
            <CapturaField control={control} name={`additionalATs.${index}.name`} label="Nombre del nuevo AT">
              {(field) => <Input placeholder="Nombre completo" className="h-11 bg-card text-[15px]" {...field} />}
            </CapturaField>
            <CapturaField control={control} name={`additionalATs.${index}.email`} label="Correo nuevo AT">
              {(field) => <Input type="email" placeholder="correo@ejemplo.com" className="h-11 bg-card text-[15px]" {...field} />}
            </CapturaField>
            <button
              type="button"
              onClick={() => remove(index)}
              aria-label="Quitar AT"
              title="Quitar"
              className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors duration-200 hover:border-destructive-border hover:text-destructive"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => append({ name: "", email: "" })}
          className="flex h-[46px] items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-dashed border-[hsl(var(--chart-5))] text-sm font-medium text-primary transition-colors duration-200 hover:border-faint hover:bg-secondary"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          Agregar otro AT
        </button>
      </div>
    </div>
  );
};

export default StepAdministrador;
