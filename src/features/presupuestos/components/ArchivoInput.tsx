import { FileText, FileUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ArchivoInputProps {
  id: string;
  titulo: string;
  ayuda: string;
  archivo: File | null;
  onChange: (archivo: File | null) => void;
  accept?: string;
}

/** Zona para subir un documento; muestra el archivo elegido con opción de quitarlo. */
const ArchivoInput = ({ id, titulo, ayuda, archivo, onChange, accept = ".pdf,.doc,.docx" }: ArchivoInputProps) =>
  archivo ? (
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
      <Button type="button" variant="ghost" size="icon" onClick={() => onChange(null)} aria-label="Quitar documento">
        <X className="h-4 w-4" />
      </Button>
    </div>
  ) : (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed px-4 py-3 transition-colors hover:border-primary hover:bg-accent/50"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent">
        <FileUp className="h-4 w-4 text-primary" strokeWidth={1.75} />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-foreground">{titulo}</span>
        <span className="block text-xs text-muted-foreground">{ayuda}</span>
      </span>
      <input id={id} type="file" accept={accept} className="sr-only" onChange={(e) => onChange(e.target.files?.[0] ?? null)} />
    </label>
  );

export default ArchivoInput;
