import { Plus, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SectionCard from "@/components/layout/SectionCard";
import { campoClass, etiquetaClass } from "./formStyles";
import type { PersonaAdicional } from "@/utils/contractPdfGenerator";

interface ContratoPersonasCardProps {
  personas: PersonaAdicional[];
  onChange: (index: number, field: keyof PersonaAdicional, value: string) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
}

const CAMPOS: { field: keyof PersonaAdicional; label: string; placeholder: string; type?: string }[] = [
  { field: "nombre", label: "Nombre completo", placeholder: "Nombre completo" },
  { field: "direccion", label: "Dirección", placeholder: "Dirección" },
  { field: "telefono", label: "Teléfono", placeholder: "+56 9 1234 5678" },
  { field: "email", label: "Email", placeholder: "email@ejemplo.com", type: "email" },
];

/** Personas adicionales que firman el contrato (persona 2, 3...). Solo contrato automático. */
const ContratoPersonasCard = ({ personas, onChange, onAdd, onRemove }: ContratoPersonasCardProps) => (
  <SectionCard
    icon={Users}
    title="Personas adicionales"
    description="Otras personas que firman el contrato"
    actions={
      <Button type="button" variant="outline" size="sm" onClick={onAdd} className="shrink-0 gap-1.5">
        <Plus className="h-4 w-4" />
        Agregar persona
      </Button>
    }
  >
    {personas.length === 0 ? (
      <p className="text-sm text-muted-foreground">Sin personas adicionales. El contrato lo firma solo el representante legal.</p>
    ) : (
      <div className="grid gap-3 lg:grid-cols-2">
        {personas.map((persona, index) => (
          <div key={index} className="space-y-3 rounded-2xl bg-muted p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-foreground">Persona {index + 2}</p>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => onRemove(index)}
                aria-label={`Quitar persona ${index + 2}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {CAMPOS.map(({ field, label, placeholder, type }) => (
                <div key={field} className="flex min-w-0 flex-col gap-[5px]">
                  <Label htmlFor={`persona-${index}-${field}`} className={etiquetaClass}>{label}</Label>
                  <Input
                    id={`persona-${index}-${field}`}
                    className={`${campoClass} bg-card`}
                    type={type ?? "text"}
                    placeholder={placeholder}
                    value={persona[field]}
                    onChange={(e) => onChange(index, field, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    )}
  </SectionCard>
);

export default ContratoPersonasCard;
