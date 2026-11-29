import { FileText, FileUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FacturaUploadProps {
  file: File | null;
  onChange: (file: File | null) => void;
  disabled?: boolean;
  /** Texto bajo el título de la zona de carga. */
  hint?: string;
}

/** Zona de carga de la factura (PDF, imagen o Word). */
const FacturaUpload = ({ file, onChange, disabled, hint = "PDF, JPG, PNG o DOC" }: FacturaUploadProps) =>
  file ? (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-primary/20 bg-accent px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card">
          <FileText className="h-4 w-4 text-primary" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
          <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(0)} KB</p>
        </div>
      </div>
      <Button type="button" variant="ghost" size="icon" onClick={() => onChange(null)} disabled={disabled} aria-label="Quitar factura">
        <X className="h-4 w-4" />
      </Button>
    </div>
  ) : (
    <label
      htmlFor="factura-archivo"
      className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed px-4 py-5 transition-colors hover:border-primary hover:bg-accent/50"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent">
        <FileUp className="h-4 w-4 text-primary" strokeWidth={1.75} />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-foreground">
          Subir la factura <span className="text-destructive">*</span>
        </span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
      <input
        id="factura-archivo"
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
        className="sr-only"
        onChange={(e) => onChange(e.target.files?.[0] || null)}
      />
    </label>
  );

export default FacturaUpload;
