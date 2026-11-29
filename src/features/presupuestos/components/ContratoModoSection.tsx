import { FileUp, Sparkles } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import type { ModoContrato } from "../contrato";

const OPCIONES: { value: ModoContrato; titulo: string; descripcion: string; icon: typeof FileUp }[] = [
  {
    value: "auto",
    titulo: "Contrato automático",
    descripcion: "Se generará el contrato desde la plantilla con los datos que completes.",
    icon: Sparkles,
  },
  {
    value: "manual",
    titulo: "Cargar manual",
    descripcion: "Adjuntarás tu propio documento. Solo se piden los datos de comunidad que aparecen en el reporte.",
    icon: FileUp,
  },
];

/** Elección del tipo de contrato: generado por plantilla o subido a mano. */
const ContratoModoSection = ({ modo, onModoChange }: { modo: ModoContrato; onModoChange: (modo: ModoContrato) => void }) => (
  <RadioGroup value={modo} onValueChange={(v) => onModoChange(v as ModoContrato)} className="grid gap-3 md:grid-cols-2">
    {OPCIONES.map(({ value, titulo, descripcion, icon: Icon }) => (
      <label
        key={value}
        htmlFor={`contrato-modo-${value}`}
        className={cn(
          "flex cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-2.5 transition-colors",
          modo === value ? "border-primary bg-accent" : "hover:bg-muted/50"
        )}
      >
        <RadioGroupItem value={value} id={`contrato-modo-${value}`} className="mt-0.5" />
        <div className="flex-1">
          <p className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Icon className="h-4 w-4 text-primary" strokeWidth={1.75} />
            {titulo}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{descripcion}</p>
        </div>
      </label>
    ))}
  </RadioGroup>
);

export default ContratoModoSection;
