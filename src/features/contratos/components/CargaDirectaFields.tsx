import { type ReactNode } from "react";
import { FileUp } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { fieldErrorClass } from "@/components/layout/styles";
import { campoClass, etiquetaClass } from "@/features/presupuestos/components/formStyles";
import { cn } from "@/lib/utils";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { type CargaDirectaValues } from "../schema";

type ClavesDe<T, V> = { [K in keyof T]-?: NonNullable<T[K]> extends V ? K : never }[keyof T];
type CampoTextoName = ClavesDe<CargaDirectaValues, string>;
type CampoNumeroName = ClavesDe<CargaDirectaValues, number>;

type Opcion = { value: string; label: string };

export function Fila({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-x-3 gap-y-2.5 sm:grid-cols-2">{children}</div>;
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
        <FormItem className="min-w-0 space-y-[5px]">
          <FormLabel className={etiquetaClass}>{label}</FormLabel>
          <FormControl>
            {multilinea ? (
              <Textarea rows={2} className="min-h-[56px] resize-none rounded-[11px]" placeholder={placeholder} {...field} value={field.value ?? ""} />
            ) : (
              <Input className={campoClass} type={type} max={max} placeholder={placeholder} {...field} value={field.value ?? ""} />
            )}
          </FormControl>
          <FormMessage className={fieldErrorClass} />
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
        <FormItem className="min-w-0 space-y-[5px]">
          <FormLabel className={etiquetaClass}>{label}</FormLabel>
          <FormControl>
            <Input
              className={campoClass}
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
          <FormMessage className={fieldErrorClass} />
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
        <FormItem className="min-w-0 space-y-[5px]">
          <FormLabel className={etiquetaClass}>{label}</FormLabel>
          <Select value={field.value ?? ""} onValueChange={field.onChange}>
            <FormControl>
              <SelectTrigger className={campoClass}>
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
          <FormMessage className={fieldErrorClass} />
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
        <FormItem className="flex h-[38px] items-center justify-between gap-3 space-y-0 rounded-[11px] bg-muted px-3">
          <FormLabel className={etiquetaClass}>{label}</FormLabel>
          <FormControl>
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          </FormControl>
        </FormItem>
      )}
    />
  );
}

type CampoSegmentoProps = { name: CampoTextoName; label: string; opciones: Opcion[] };

/** Elección entre pocas opciones como control segmentado (p. ej. la moneda). */
export function CampoSegmento({ name, label, opciones }: CampoSegmentoProps) {
  const { control } = useFormContext<CargaDirectaValues>();
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="min-w-0 space-y-[5px]">
          <FormLabel className={etiquetaClass}>{label}</FormLabel>
          <div role="radiogroup" aria-label={label} className="flex h-[38px] gap-1 rounded-xl bg-rail p-[3px]">
            {opciones.map((opcion) => {
              const on = field.value === opcion.value;
              return (
                <button
                  key={opcion.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => field.onChange(opcion.value)}
                  className={cn(
                    "flex-1 whitespace-nowrap rounded-[9px] text-[13px] font-medium transition-all duration-200",
                    on ? "bg-card text-foreground shadow-control" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {opcion.label}
                </button>
              );
            })}
          </div>
          <FormMessage className={fieldErrorClass} />
        </FormItem>
      )}
    />
  );
}

type CampoArchivoProps = { id: string; label: string; ayuda: string; archivo: File | null; onChange: (archivo: File | null) => void };

/** Zona punteada para un archivo opcional; muestra el nombre del archivo elegido. */
export function CampoArchivo({ id, label, ayuda, archivo, onChange }: CampoArchivoProps) {
  return (
    <div className="min-w-0 space-y-[5px]">
      <span className={etiquetaClass}>{label}</span>
      <label
        htmlFor={id}
        className={cn(
          "relative flex min-h-[38px] cursor-pointer items-center gap-2.5 rounded-[11px] border-[1.5px] border-dashed px-3 py-1.5 text-[13px] text-subtle transition-colors duration-200 hover:border-primary focus-within:border-primary",
          archivo ? "border-primary/40 bg-accent" : "border-input bg-card"
        )}
      >
        <FileUp className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden />
        <span className="min-w-0 truncate">{archivo ? archivo.name : ayuda}</span>
        <input id={id} type="file" accept=".pdf,.doc,.docx" aria-label={label} className="sr-only" onChange={(e) => onChange(e.target.files?.[0] ?? null)} />
      </label>
    </div>
  );
}
