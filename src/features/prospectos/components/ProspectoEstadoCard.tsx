import type { Control } from "react-hook-form";
import { ArrowRight, Check, Flag, Loader2 } from "lucide-react";
import { FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { gradServicioClass } from "../styles";
import { ESTADO_LABEL, PASOS_PROSPECTO, siguientePaso } from "../types";
import { ESTADOS_EDITABLES, type ProspectoFormValues } from "../schema";

const DESCRIPCION_PASO: Record<string, string> = {
  "Primer Contacto": "Contacto inicial con la administración",
  "Segundo Contacto": "Seguimiento antes de cotizar",
  "Presupuesto Enviado": "Presupuesto creado y enviado",
};

interface ProspectoEstadoCardProps {
  control: Control<ProspectoFormValues>;
  /** Estado guardado en la base (el del formulario puede tener cambios sin guardar). */
  estadoGuardado: string;
  estadoFormulario: string;
  onSiguientePaso: () => void;
  pending: boolean;
}

/** Tarjeta con el degradado del servicio: las tres etapas, cambio manual de etapa y próximo paso. */
const ProspectoEstadoCard = ({ control, estadoGuardado, estadoFormulario, onSiguientePaso, pending }: ProspectoEstadoCardProps) => {
  const actual = PASOS_PROSPECTO.indexOf(estadoFormulario as (typeof PASOS_PROSPECTO)[number]);
  const paso = siguientePaso(estadoFormulario);
  const editable = ESTADOS_EDITABLES.includes(estadoGuardado);

  return (
    <section className={cn("flex flex-1 flex-col gap-4 rounded-card px-5 pb-5 pt-[18px]", gradServicioClass)}>
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary-foreground/30 bg-primary-foreground/15">
          <Flag className="h-4 w-4" strokeWidth={1.75} />
        </span>
        <div>
          <h2 className="text-base font-medium leading-5">Estado del prospecto</h2>
          <p className="mt-0.5 text-[12.5px] text-primary-foreground/80">Etapa actual y próximo paso</p>
        </div>
      </div>

      <ol aria-label="Etapas del prospecto" className="flex flex-col">
        {PASOS_PROSPECTO.map((p, i) => {
          const done = actual > i;
          const current = actual === i;
          const last = i === PASOS_PROSPECTO.length - 1;
          return (
            <li key={p} className="flex gap-3" aria-current={current ? "step" : undefined}>
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12.5px] font-semibold transition-all duration-300",
                    done && "bg-primary-foreground text-primary",
                    current && "bg-primary-foreground/15 shadow-[0_0_0_2px_hsl(var(--primary-foreground))]",
                    !done && !current && "shadow-[inset_0_0_0_1px_hsl(var(--primary-foreground)/0.45)]"
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : i + 1}
                </span>
                {!last && <span className={cn("my-1 min-h-[14px] w-px flex-1", done ? "bg-primary-foreground" : "bg-primary-foreground/30")} aria-hidden />}
              </div>
              <div className={cn("pt-1", last ? "pb-0" : "pb-3")}>
                <p className={cn("flex items-center gap-2 text-sm", current ? "font-semibold" : done ? "font-medium" : "text-primary-foreground/75")}>
                  {ESTADO_LABEL[p]}
                  {current && <span className="flex h-5 items-center rounded-full bg-primary-foreground/20 px-2 text-[11.5px] font-medium">Actual</span>}
                </p>
                <p className="mt-0.5 text-[12.5px] text-primary-foreground/80">{DESCRIPCION_PASO[p]}</p>
              </div>
            </li>
          );
        })}
      </ol>

      {editable ? (
        <div className="mt-auto flex flex-col gap-2.5 border-t border-primary-foreground/20 pt-3.5">
          <FormField
            control={control}
            name="estado_contacto"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel className="text-[12.5px] font-medium text-primary-foreground/85">Cambiar etapa</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="h-10 rounded-xl border-primary-foreground/30 bg-primary-foreground/10 px-2.5 text-primary-foreground focus:border-primary-foreground focus:bg-primary-foreground/15 focus:shadow-none [&>svg]:text-primary-foreground [&>svg]:opacity-80">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {ESTADOS_EDITABLES.map((e) => (
                      <SelectItem key={e} value={e}>
                        {ESTADO_LABEL[e]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
          {paso && (
            <button
              type="button"
              onClick={onSiguientePaso}
              disabled={pending}
              className="flex h-11 items-center justify-center gap-2 rounded-[13px] bg-primary-foreground text-[14.5px] font-medium text-primary shadow-[0_10px_20px_-12px_hsl(var(--foreground)/0.5)] transition-transform duration-150 active:scale-[.98] disabled:opacity-70"
            >
              {pending && <Loader2 className="h-[15px] w-[15px] animate-spin" />}
              {paso.label}
              {!pending && <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />}
            </button>
          )}
        </div>
      ) : (
        <p className="mt-auto border-t border-primary-foreground/20 pt-3.5 text-sm text-primary-foreground/85">
          Este prospecto ya está en «{ESTADO_LABEL[estadoGuardado] ?? estadoGuardado}» y se gestiona desde Presupuestos.
        </p>
      )}
    </section>
  );
};

export default ProspectoEstadoCard;
