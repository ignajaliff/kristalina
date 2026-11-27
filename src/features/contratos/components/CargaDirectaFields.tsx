import { type ReactNode } from "react";
import { useFormContext } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { type CargaDirectaValues } from "../schema";

type ClavesDe<T, V> = { [K in keyof T]-?: NonNullable<T[K]> extends V ? K : never }[keyof T];
type CampoTextoName = ClavesDe<CargaDirectaValues, string>;
type CampoNumeroName = ClavesDe<CargaDirectaValues, number>;

type Opcion = { value: string; label: string };

export function Seccion({ titulo, descripcion, children }: { titulo: string; descripcion?: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <div className="rounded-md border bg-muted px-3 py-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">{titulo}</h3>
        {descripcion && <p className="mt-0.5 text-xs text-muted-foreground">{descripcion}</p>}
      </div>
      {children}
    </section>
  );
}

export function Fila({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>;
}

type CampoTextoProps = {
  name: CampoTextoName;
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "date";
  max?: string;
  multilinea?: boolean;
};

export function CampoTexto({ name, label, placeholder, type = "text", max, multilinea = false }: CampoTextoProps) {
  const { control } = useFormContext<CargaDirectaValues>();
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            {multilinea ? (
              <Textarea placeholder={placeholder} {...field} value={field.value ?? ""} />
            ) : (
              <Input type={type} max={max} placeholder={placeholder} {...field} value={field.value ?? ""} />
            )}
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

type CampoNumeroProps = { name: CampoNumeroName; label: string; placeholder?: string; min?: number; step?: string };

export function CampoNumero({ name, label, placeholder = "0", min = 0, step }: CampoNumeroProps) {
  const { control } = useFormContext<CargaDirectaValues>();
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input
              type="number"
              inputMode="decimal"
              min={min}
              step={step}
              placeholder={placeholder}
              name={field.name}
              ref={field.ref}
              onBlur={field.onBlur}
              value={field.value ?? ""}
              // Campo vacío = sin valor (undefined), para que Zod lo marque como requerido.
              onChange={(e) => field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

type CampoSelectProps = { name: CampoTextoName; label: string; opciones: Opcion[]; placeholder?: string };

export function CampoSelect({ name, label, opciones, placeholder }: CampoSelectProps) {
  const { control } = useFormContext<CargaDirectaValues>();
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <Select value={field.value ?? ""} onValueChange={field.onChange}>
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {opciones.map((opcion) => (
                <SelectItem key={opcion.value} value={opcion.value}>
                  {opcion.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export function CampoSwitch({ name, label }: { name: ClavesDe<CargaDirectaValues, boolean>; label: string }) {
  const { control } = useFormContext<CargaDirectaValues>();
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex items-center justify-between space-y-0 rounded-md border bg-muted px-3 py-2.5">
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          </FormControl>
        </FormItem>
      )}
    />
  );
}

type CampoArchivoProps = { id: string; label: string; ayuda: string; onChange: (archivo: File | null) => void };

export function CampoArchivo({ id, label, ayuda, onChange }: CampoArchivoProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="file"
        accept=".pdf,.doc,.docx"
        className="text-xs"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
      <p className="text-xs text-muted-foreground">{ayuda}</p>
    </div>
  );
}
