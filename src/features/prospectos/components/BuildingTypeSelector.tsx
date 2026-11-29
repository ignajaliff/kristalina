import { Building, Briefcase, Factory, Hospital, Landmark, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type BuildingType = "Condominio" | "Oficina" | "Hospitalario" | "Institucion" | "Industria";

const OPTIONS: { type: BuildingType; label: string; icon: LucideIcon }[] = [
  { type: "Condominio", label: "Condominios", icon: Building },
  { type: "Oficina", label: "Oficinas", icon: Briefcase },
  { type: "Hospitalario", label: "Hospitalarios", icon: Hospital },
  { type: "Institucion", label: "Instituciones", icon: Landmark },
  { type: "Industria", label: "Industrias", icon: Factory },
];

// Grilla de 6 columnas: 3 tarjetas arriba (2 col c/u) y 2 abajo (3 col c/u).
const SPAN = ["lg:col-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-3", "sm:col-span-2 lg:col-span-3"];

interface BuildingTypeSelectorProps {
  onSelect: (type: BuildingType) => void;
}

const BuildingTypeSelector = ({ onSelect }: BuildingTypeSelectorProps) => (
  <section aria-labelledby="building-type-title" className="space-y-6">
    <div className="space-y-1">
      <h2 id="building-type-title" className="text-2xl font-semibold tracking-tight text-foreground">
        Selecciona el tipo de edificio
      </h2>
      <p className="text-sm text-muted-foreground">Elige una opción para cargar el formulario del cliente.</p>
    </div>

    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-6">
      {OPTIONS.map(({ type, label, icon: Icon }, i) => (
        <button
          key={type}
          type="button"
          onClick={() => onSelect(type)}
          className={cn(
            "group flex min-h-[220px] flex-col items-center justify-center gap-5 rounded-xl bg-primary p-8 text-primary-foreground shadow-sm transition-all",
            "hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            SPAN[i]
          )}
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-primary-foreground/30 bg-primary-foreground/10 transition-colors group-hover:bg-primary-foreground/20">
            <Icon className="h-7 w-7 text-primary-foreground" strokeWidth={1.5} />
          </span>
          <span className="text-lg font-semibold">{label}</span>
        </button>
      ))}
    </div>
  </section>
);

export default BuildingTypeSelector;
