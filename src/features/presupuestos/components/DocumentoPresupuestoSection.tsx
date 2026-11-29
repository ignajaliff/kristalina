import { FileText, FileUp, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

export type ModoDocumento = "manual" | "automatico";

interface DocumentoPresupuestoSectionProps {
  modo: ModoDocumento;
  onModoChange: (modo: ModoDocumento) => void;
  archivo: File | null;
  onArchivoChange: (archivo: File | null) => void;
}

const OPCIONES: { value: ModoDocumento; titulo: string; descripcion: string; icon: typeof FileUp }[] = [
  { value: "manual", titulo: "Hecho manualmente", descripcion: "Sube el documento que preparaste.", icon: FileUp },
  { value: "automatico", titulo: "Automático", descripcion: "Se genera con la plantilla del sistema.", icon: Sparkles },
];

/** Elección del documento del presupuesto: subido a mano o generado por plantilla. */
const DocumentoPresupuestoSection = ({ modo, onModoChange, archivo, onArchivoChange }: DocumentoPresupuestoSectionProps) => (
  <div className="space-y-3">
    <RadioGroup value={modo} onValueChange={(v) => onModoChange(v as ModoDocumento)} className="grid gap-2">
      {OPCIONES.map(({ value, titulo, descripcion, icon: Icon }) => (
        <label
          key={value}
          htmlFor={`modo-${value}`}
          className={cn(
            "flex cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-2.5 transition-colors",
            modo === value ? "border-primary bg-accent" : "hover:bg-muted/50"
          )}
        >
          <RadioGroupItem value={value} id={`modo-${value}`} className="mt-0.5" />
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

    {modo === "manual" &&
      (archivo ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-primary/20 bg-accent px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card">
              <FileText className="h-4 w-4 text-primary" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{archivo.name}</p>
              <p className="text-xs text-muted-foreground">{(archivo.size / 1024).toFixed(0)} KB</p>
            </div>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={() => onArchivoChange(null)} aria-label="Quitar documento">
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <label
          htmlFor="presupuesto-archivo"
          className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed px-4 py-3 transition-colors hover:border-primary hover:bg-accent/50"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent">
            <FileUp className="h-4 w-4 text-primary" strokeWidth={1.75} />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-medium text-foreground">Subir el presupuesto</span>
            <span className="block text-xs text-muted-foreground">PDF, DOC o DOCX · necesario para crear</span>
          </span>
          <input
            id="presupuesto-archivo"
            type="file"
            accept=".pdf,.doc,.docx"
            className="sr-only"
            onChange={(e) => onArchivoChange(e.target.files?.[0] ?? null)}
          />
        </label>
      ))}
  </div>
);

export default DocumentoPresupuestoSection;
