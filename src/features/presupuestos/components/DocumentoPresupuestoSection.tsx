import { FileText, FileUp, X } from "lucide-react";
import OpcionRadio from "@/features/prospectos/components/OpcionRadio";

export type ModoDocumento = "manual" | "automatico";

interface DocumentoPresupuestoSectionProps {
  modo: ModoDocumento;
  onModoChange: (modo: ModoDocumento) => void;
  archivo: File | null;
  onArchivoChange: (archivo: File | null) => void;
}

const OPCIONES: { value: ModoDocumento; titulo: string; descripcion: string }[] = [
  { value: "manual", titulo: "Hecho manualmente", descripcion: "Sube el documento que preparaste." },
  { value: "automatico", titulo: "Automático", descripcion: "Se genera con la plantilla del sistema." },
];

/** Elección del documento del presupuesto: subido a mano o generado por plantilla. */
const DocumentoPresupuestoSection = ({ modo, onModoChange, archivo, onArchivoChange }: DocumentoPresupuestoSectionProps) => (
  <div className="flex flex-col gap-3">
    <div role="radiogroup" aria-label="Cómo se arma el presupuesto" className="grid grid-cols-[max-content_minmax(0,1fr)] gap-2">
      {OPCIONES.map(({ value, titulo, descripcion }) => (
        <OpcionRadio
          key={value}
          activa={modo === value}
          onSelect={() => onModoChange(value)}
          title={descripcion}
          className="min-w-0 gap-2.5 rounded-[14px] px-2.5 py-2.5 text-[13.5px] font-medium"
        >
          <span className="min-w-0">{titulo}</span>
        </OpcionRadio>
      ))}
    </div>

    {modo === "automatico" && <p className="text-[12.5px] text-muted-foreground">Se genera con la plantilla del sistema; no hace falta subir nada.</p>}

    {modo === "manual" &&
      (archivo ? (
        <div className="flex items-center justify-between gap-2.5 rounded-[14px] bg-accent px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card text-primary">
              <FileText className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{archivo.name}</p>
              <p className="mt-px text-[12.5px] text-muted-foreground">{Math.max(1, Math.round(archivo.size / 1024))} KB</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onArchivoChange(null)}
            aria-label="Quitar documento"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-subtle transition-colors hover:bg-card hover:text-foreground"
          >
            <X className="h-[15px] w-[15px]" strokeWidth={2} />
          </button>
        </div>
      ) : (
        <label
          htmlFor="presupuesto-archivo"
          className="flex cursor-pointer items-center gap-3 rounded-[14px] border-[1.5px] border-dashed border-[hsl(var(--chart-5))] px-3.5 py-3 transition-colors duration-200 focus-within:border-subtle focus-within:bg-muted hover:border-subtle hover:bg-muted"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
            <FileUp className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-medium text-foreground">Subir el presupuesto</span>
            <span className="block text-[12.5px] text-muted-foreground">PDF, DOC o DOCX · necesario para crear</span>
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
