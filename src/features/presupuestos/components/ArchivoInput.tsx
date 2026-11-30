import { FileText, FileUp, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ArchivoInputProps {
  id: string;
  titulo: string;
  ayuda: string;
  archivo: File | null;
  onChange: (archivo: File | null) => void;
  accept?: string;
  /** Marca la zona en rojo (documento obligatorio sin subir). */
  falta?: boolean;
}

/** Zona punteada para subir un documento; muestra el archivo elegido con opción de quitarlo. */
const ArchivoInput = ({ id, titulo, ayuda, archivo, onChange, accept = ".pdf,.doc,.docx", falta }: ArchivoInputProps) =>
  archivo ? (
    <div className="flex items-center justify-between gap-3 rounded-[14px] bg-accent px-3.5 py-3 shadow-[inset_0_0_0_1.5px_hsl(var(--primary)/0.25)]">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary">
          <FileText className="h-4 w-4" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{archivo.name}</p>
          <p className="text-[12.5px] text-muted-foreground">{(archivo.size / 1024).toFixed(0)} KB</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onChange(null)}
        aria-label="Quitar documento"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-subtle transition-colors hover:bg-card hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  ) : (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-[14px] border-[1.5px] border-dashed bg-card px-3.5 py-3 transition-colors duration-200 hover:border-primary hover:bg-accent focus-within:border-primary",
        falta ? "border-destructive" : "border-input"
      )}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
        <FileUp className="h-4 w-4" strokeWidth={1.75} />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-foreground">{titulo}</span>
        <span className="block text-[12.5px] text-muted-foreground">{ayuda}</span>
      </span>
      <input id={id} type="file" accept={accept} className="sr-only" onChange={(e) => onChange(e.target.files?.[0] ?? null)} />
    </label>
  );

export default ArchivoInput;
