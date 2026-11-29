import { useFieldArray, type Control, type FieldPath } from "react-hook-form";
import { Building2, Plus, Trash2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SectionHeader } from "@/components/layout/SectionCard";
import { fieldErrorClass, fieldLabelClass } from "@/components/layout/styles";
import { cn } from "@/lib/utils";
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
}

const TextField = ({ control, name, label, placeholder, type = "text", className }: TextFieldProps) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem className={cn("space-y-1.5", className)}>
        <FormLabel className={fieldLabelClass}>{label}</FormLabel>
        <FormControl>
          <Input className="h-9" type={type} placeholder={placeholder} {...field} value={(field.value as string | number | undefined) ?? ""} />
        </FormControl>
        <FormMessage className={fieldErrorClass} />
      </FormItem>
    )}
  />
);

/** Datos editables del prospecto en dos tarjetas: edificio y contacto/administración. */
const ProspectoInfoCard = ({ control }: { control: FormControlType }) => {
  const { fields, append, remove } = useFieldArray({ control, name: "additional_at" });

  return (
    <>
      <Card className="flex h-full flex-col overflow-hidden rounded-xl">
        <SectionHeader icon={Building2} title="Información del edificio" description="Comunidad y ubicación" />
        <div className="grid flex-1 grid-cols-2 content-start gap-x-4 gap-y-4 p-5">
          <TextField control={control} name="communityname" label="Nombre de la comunidad" className="col-span-2" />
          <TextField control={control} name="buildingaddress" label="Dirección" placeholder="Calle y número" className="col-span-2" />
          <TextField control={control} name="comuna" label="Comuna" />
          <TextField control={control} name="region" label="Región" />
          <FormField
            control={control}
            name="buildingtype"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel className={fieldLabelClass}>Tipo de edificio</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {TIPOS_EDIFICIO.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage className={fieldErrorClass} />
              </FormItem>
            )}
          />
          <TextField control={control} name="units" label="Unidades" type="number" placeholder="0" />
          <FormField
            control={control}
            name="notas"
            render={({ field }) => (
              <FormItem className="col-span-2 space-y-1.5">
                <FormLabel className={fieldLabelClass}>Notas</FormLabel>
                <FormControl>
                  <Textarea rows={2} placeholder="Observaciones del prospecto..." className="min-h-[64px] resize-none" {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage className={fieldErrorClass} />
              </FormItem>
            )}
          />
        </div>
      </Card>

      <Card className="flex h-full flex-col overflow-hidden rounded-xl">
        <SectionHeader icon={UserRound} title="Contacto y administración" description="Administrador y personas a contactar" />
        <div className="grid flex-1 grid-cols-2 content-start gap-x-4 gap-y-4 p-5">
          <TextField control={control} name="adminname" label="Nombre del administrador" className="col-span-2" />
          <TextField control={control} name="adminemail" label="Email del administrador" type="email" placeholder="correo@ejemplo.com" className="col-span-2" />
          <TextField control={control} name="managementcompany" label="Empresa administradora" />
          <TextField control={control} name="nombre_portero" label="Contacto en el edificio" placeholder="Conserje o encargado" />

          <div className="col-span-2 space-y-3 rounded-lg bg-muted/50 p-3">
            <div className="flex items-center justify-between gap-3">
              <p className={fieldLabelClass}>
                Contactos adicionales{fields.length > 0 && ` (${fields.length})`}
              </p>
              <Button type="button" variant="ghost" size="sm" className="h-7 gap-1 px-2 text-primary hover:text-primary" onClick={() => append({ name: "", email: "" })}>
                <Plus className="h-3.5 w-3.5" />
                Agregar
              </Button>
            </div>
            {fields.length === 0 && <p className="text-sm text-muted-foreground">Sin contactos adicionales.</p>}
            {fields.map((item, index) => (
              <div key={item.id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                <TextField control={control} name={`additional_at.${index}.name`} label="Nombre" />
                <TextField control={control} name={`additional_at.${index}.email`} label="Email" type="email" />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-muted-foreground hover:text-destructive"
                  onClick={() => remove(index)}
                  aria-label="Quitar contacto"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </>
  );
};

export default ProspectoInfoCard;
