import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { TIPOS_CAPTURA, type BuildingType } from "./schema";

// Grilla de 6 columnas en escritorio: 3 tarjetas arriba y 2 abajo. En celular, 2 columnas y la última a lo ancho.
const SPAN = ["md:col-span-2", "md:col-span-2", "md:col-span-2", "md:col-span-3", "col-span-2 md:col-span-3"];

interface StepTipoProps {
  value: BuildingType | null;
  onPick: (type: BuildingType) => void;
}

/** Paso 1: tarjetas para elegir el tipo de edificio. */
const StepTipo = ({ value, onPick }: StepTipoProps) => (
  <div role="radiogroup" aria-label="Tipo de edificio" className="grid grid-cols-2 gap-3 md:grid-cols-6 md:gap-4">
    {TIPOS_CAPTURA.map(({ type, plural, icon: Icon }, i) => {
      const selected = value === type;
      return (
        <button
          key={type}
          type="button"
          role="radio"
          aria-checked={selected}
          onClick={() => onPick(type)}
          className={cn(
            "relative flex min-h-[132px] flex-col justify-between gap-[18px] rounded-[18px] p-[18px] text-left text-foreground transition-[box-shadow,background-color,transform] duration-200 hover:-translate-y-0.5 active:scale-[.98] md:min-h-[168px]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            selected
              ? "bg-gradient-to-b from-accent to-card shadow-[0_0_0_2px_hsl(var(--primary)),0_14px_30px_-16px_hsl(var(--primary)/0.75)]"
              : "bg-card shadow-[0_0_0_1px_hsl(var(--border))]",
            SPAN[i]
          )}
        >
          <span className={cn("flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-300", selected ? "bg-primary text-primary-foreground" : "bg-accent text-primary")}>
            <Icon className="h-6 w-6" strokeWidth={1.5} />
          </span>
          <span className="text-base font-medium leading-5 tracking-[-0.01em]">{plural}</span>
          <span
            aria-hidden
            className={cn(
              "absolute right-4 top-4 flex h-[22px] w-[22px] items-center justify-center rounded-full text-primary-foreground transition-colors duration-200",
              selected ? "bg-primary" : "border-[1.5px] border-input bg-card"
            )}
          >
            <Check className={cn("h-[13px] w-[13px] transition-transform duration-300 ease-kr", selected ? "scale-100" : "scale-0")} strokeWidth={3} />
          </span>
        </button>
      );
    })}
  </div>
);

export default StepTipo;
