import type { Control } from "react-hook-form";
import { ArrowRight, Check, Flag, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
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

/** Tarjeta azul con las etapas en vertical, cambio manual de etapa y próximo paso. */
const ProspectoEstadoCard = ({ control, estadoGuardado, estadoFormulario, onSiguientePaso, pending }: ProspectoEstadoCardProps) => {
  const actual = PASOS_PROSPECTO.indexOf(estadoFormulario as (typeof PASOS_PROSPECTO)[number]);
  const paso = siguientePaso(estadoFormulario);
  const editable = ESTADOS_EDITABLES.includes(estadoGuardado);

  return (
    <Card className="flex h-full flex-col overflow-hidden rounded-xl border-primary bg-primary text-primary-foreground">
      <div className="flex min-h-[48px] items-center gap-3 border-b border-primary-foreground/15 px-5 py-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-foreground/15">
          <Flag className="h-4 w-4" strokeWidth={1.75} />
        </span>
        <div>
          <h2 className="text-sm font-semibold">Estado del prospecto</h2>
          <p className="text-xs text-primary-foreground/75">Etapa actual y próximo paso</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 px-5 py-4">
        <ol aria-label="Etapas del prospecto">
          {PASOS_PROSPECTO.map((p, i) => {
            const done = actual > i;
            const current = actual === i;
            const last = i === PASOS_PROSPECTO.length - 1;
            return (
              <li key={p} className="relative flex gap-3 pb-3 last:pb-0">
                {!last && (
                  <span className={cn("absolute left-[13px] top-7 h-[calc(100%-28px)] w-px", done ? "bg-primary-foreground" : "bg-primary-foreground/30")} aria-hidden />
                )}
                <span
                  className={cn(
                    "relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    done && "bg-primary-foreground text-primary",
                    current && "bg-primary-foreground/15 ring-2 ring-primary-foreground",
                    !done && !current && "border border-primary-foreground/40 text-primary-foreground/60"
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : i + 1}
                </span>
                <div className="pt-0.5">
                  <p className={cn("text-sm", current ? "font-semibold" : done ? "font-medium" : "text-primary-foreground/70")}>
                    {ESTADO_LABEL[p]}
                    {current && <span className="ml-2 rounded-full bg-primary-foreground/15 px-2 py-0.5 text-[11px] font-medium">Actual</span>}
                  </p>
                  <p className="text-xs text-primary-foreground/65">{DESCRIPCION_PASO[p]}</p>
                </div>
              </li>
            );
          })}
        </ol>

        {editable ? (
          <div className="mt-auto space-y-3 border-t border-primary-foreground/15 pt-3">
            <FormField
              control={control}
              name="estado_contacto"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-xs font-medium text-primary-foreground/80">Cambiar etapa</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="h-9 border-primary-foreground/30 bg-primary-foreground/10 text-primary-foreground focus:ring-primary-foreground/50 [&>svg]:text-primary-foreground [&>svg]:opacity-80">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {ESTADOS_EDITABLES.map((e) => (
                        <SelectItem key={e} value={e}>{ESTADO_LABEL[e]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            {paso && (
              <Button
                type="button"
                onClick={onSiguientePaso}
                disabled={pending}
                className="w-full gap-2 bg-primary-foreground text-primary hover:bg-primary-foreground/90"
              >
                {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                {paso.label}
                {!pending && <ArrowRight className="h-4 w-4" />}
              </Button>
            )}
          </div>
        ) : (
          <p className="mt-auto border-t border-primary-foreground/15 pt-3 text-sm text-primary-foreground/80">
            Este prospecto ya está en «{ESTADO_LABEL[estadoGuardado] ?? estadoGuardado}» y se gestiona desde Presupuestos.
          </p>
        )}
      </div>
    </Card>
  );
};

export default ProspectoEstadoCard;
