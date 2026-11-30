import { useFieldArray, useWatch, type Control, type FieldPath } from "react-hook-form";
import { Building2, Plus, Trash2, UserRound } from "lucide-react";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import SectionCard from "@/components/layout/SectionCard";
import { fieldErrorClass } from "@/components/layout/styles";
import { cn } from "@/lib/utils";
import { inputClass, labelClass } from "../styles";
import { TIPOS_EDIFICIO } from "../types";
import type { ProspectoFormValues } from "../schema";

type FormControlType = Control<ProspectoFormValues>;

interface TextFieldProps {
  control: FormControlType;
  name: FieldPath<ProspectoFormValues>;
  label: string;
  placeholder?: string;
  type?: string;
  className?: string;
  /** Dato que falta para poder avanzar de etapa: se marca en rojo aunque el formulario sea válido. */
  missing?: boolean;
  /** Sin etiqueta visible (contactos adicionales): el nombre queda como aria-label. */
  hideLabel?: boolean;
  inputClassName?: string;
}

const TextField = ({ control, name, label, placeholder, type = "text", className, missing, hideLabel, inputClassName }: TextFieldProps) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem className={cn("min-w-0 space-y-1.5", className)}>
        {!hideLabel && <FormLabel className={cn(labelClass, missing && "text-destructive")}>{label}</FormLabel>}
        <FormControl>
          <Input
            className={cn(inputClass, missing && "border-state-overdue", inputClassName)}
            type={type}
            placeholder={placeholder}
            aria-label={hideLabel ? label : undefined}
            {...field}
            value={(field.value as string | number | undefined) ?? ""}
          />
        </FormControl>
        <FormMessage className={fieldErrorClass} />
      </FormItem>
    )}
  />
);

const gridClass = "grid grid-cols-2 content-start gap-x-3 gap-y-2.5 pb-1";

/** Datos editables del prospecto en dos tarjetas: edificio y contacto/administración. */
const ProspectoInfoCard = ({ control }: { control: FormControlType }) => {
  const { fields, append, remove } = useFieldArray({ control, name: "additional_at" });
  // Los tres datos que exige el próximo paso (ver `camposProspectoFaltantes`).
  const [adminname, adminemail, units] = useWatch({ control, name: ["adminname", "adminemail", "units"] });

  return (
    <>
      <SectionCard icon={Building2} title="Información del edificio" description="Comunidad y ubicación" scroll contentClassName={gridClass}>
        <TextField control={control} name="communityname" label="Nombre de la comunidad" className="col-span-2" />
        <TextField control={control} name="buildingaddress" label="Dirección" placeholder="Calle y número" className="col-span-2" />
        <TextField control={control} name="comuna" label="Comuna" />
        <TextField control={control} name="region" label="Región" />
        <FormField
          control={control}
          name="buildingtype"
          render={({ field }) => (
            <FormItem className="min-w-0 space-y-1.5">
              <FormLabel className={labelClass}>Tipo de edificio</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className={inputClass}>
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {TIPOS_EDIFICIO.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage className={fieldErrorClass} />
            </FormItem>
          )}
        />
        <TextField control={control} name="units" label="Unidades" type="number" placeholder="0" missing={!(Number(units) > 0)} />
        <FormField
          control={control}
          name="notas"
          render={({ field }) => (
            <FormItem className="col-span-2 space-y-1.5">
              <FormLabel className={labelClass}>Notas</FormLabel>
              <FormControl>
                <Textarea rows={2} placeholder="Observaciones del prospecto..." className="min-h-[56px] resize-none rounded-xl px-3 py-2 leading-5" {...field} value={field.value ?? ""} />
              </FormControl>
              <FormMessage className={fieldErrorClass} />
            </FormItem>
          )}
        />
      </SectionCard>

      <SectionCard
        icon={UserRound}
        title="Contacto y administración"
        description="Administrador y personas a contactar"
        scroll
        contentClassName={gridClass}
      >
        <TextField control={control} name="adminname" label="Nombre del administrador" className="col-span-2" missing={!adminname?.trim()} />
        <TextField
          control={control}
          name="adminemail"
          label="Email del administrador"
          type="email"
          placeholder="correo@ejemplo.com"
          className="col-span-2"
          missing={!adminemail?.trim()}
        />
        <TextField control={control} name="managementcompany" label="Empresa administradora" />
        <TextField control={control} name="nombre_portero" label="Contacto en el edificio" placeholder="Conserje o encargado" />

        <div className="col-span-2 flex flex-col gap-2.5 rounded-2xl bg-muted p-3">
          <div className="flex items-center justify-between gap-2.5">
            <p className={labelClass}>Contactos adicionales{fields.length > 0 && ` (${fields.length})`}</p>
            <button
              type="button"
              onClick={() => append({ name: "", email: "" })}
              className="flex h-[30px] items-center gap-[5px] rounded-full bg-card px-2.5 text-[13px] font-medium text-primary shadow-[0_0_0_1px_hsl(var(--border))] transition-colors hover:bg-accent"
            >
              <Plus className="h-[13px] w-[13px]" strokeWidth={2.25} />
              Agregar
            </button>
          </div>
          {fields.length === 0 && <p className="text-[13.5px] text-muted-foreground">Sin contactos adicionales.</p>}
          {fields.map((item, index) => (
            <div key={item.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-start gap-2">
              <TextField control={control} name={`additional_at.${index}.name`} label="Nombre" placeholder="Nombre" hideLabel inputClassName="bg-card text-[13.5px]" />
              <TextField control={control} name={`additional_at.${index}.email`} label="Email" placeholder="Email" type="email" hideLabel inputClassName="bg-card text-[13.5px]" />
              <button
                type="button"
                onClick={() => remove(index)}
                aria-label="Quitar contacto"
                className="flex h-[38px] w-9 items-center justify-center rounded-[10px] text-faint transition-colors hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          ))}
        </div>
      </SectionCard>
    </>
  );
};

export default ProspectoInfoCard;
