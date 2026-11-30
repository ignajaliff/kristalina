import { cn } from "@/lib/utils";
import type { ModoContrato } from "../contrato";

const OPCIONES: { value: ModoContrato; titulo: string; descripcion: string }[] = [
  { value: "auto", titulo: "Contrato automático", descripcion: "Se generará el contrato desde la plantilla con los datos que completes." },
  { value: "manual", titulo: "Cargar manual", descripcion: "Adjuntarás tu propio documento. Solo se piden los datos de comunidad que aparecen en el reporte." },
];

/** Elección del tipo de contrato: generado por plantilla o subido a mano. */
const ContratoModoSection = ({ modo, onModoChange, disabled }: { modo: ModoContrato; onModoChange: (modo: ModoContrato) => void; disabled?: boolean }) => (
  <div role="radiogroup" aria-label="Tipo de contrato" className="grid shrink-0 gap-2.5 sm:grid-cols-2">
    {OPCIONES.map(({ value, titulo, descripcion }) => {
      const on = modo === value;
      return (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={on}
          disabled={disabled}
          onClick={() => onModoChange(value)}
          className={cn(
            "flex items-start gap-3 rounded-2xl px-3.5 py-3 text-left text-foreground transition-[background-color,box-shadow] duration-200",
            on ? "bg-accent shadow-[0_0_0_1.5px_hsl(var(--primary))]" : "bg-card shadow-control hover:shadow-control-hover"
          )}
        >
          <span className={cn("mt-0.5 h-4 w-4 shrink-0 rounded-full bg-card", on ? "border-[5px] border-primary" : "border-[1.5px] border-[hsl(var(--chart-5))]")} />
          <span>
            <span className="block text-sm font-medium">{titulo}</span>
            <span className="mt-0.5 block text-[12.5px] leading-[17px] text-muted-foreground">{descripcion}</span>
          </span>
        </button>
      );
    })}
  </div>
);

export default ContratoModoSection;
