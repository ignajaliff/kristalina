import { FileText, FileUp, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface FacturaUploadProps {
  file: File | null;
  onChange: (file: File | null) => void;
  disabled?: boolean;
  /** Título de la zona de carga. */
  title?: string;
  /** Texto bajo el título de la zona de carga. */
  hint?: string;
}

/** Zona de carga de la factura (PDF, imagen o Word). */
const FacturaUpload = ({ file, onChange, disabled, title = "Subir la factura", hint = "PDF, JPG, PNG o DOC" }: FacturaUploadProps) =>
  file ? (
    <div className="flex animate-pop items-center justify-between gap-2.5 rounded-2xl bg-accent px-3.5 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card text-primary">
          <FileText className="h-[17px] w-[17px]" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
          <p className="mt-px text-[12.5px] text-muted-foreground">{Math.max(1, Math.round(file.size / 1024))} KB</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onChange(null)}
        disabled={disabled}
        aria-label="Quitar factura"
        className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-subtle transition-colors hover:bg-card hover:text-foreground disabled:opacity-50"
      >
        <X className="h-4 w-4" strokeWidth={2} />
      </button>
    </div>
  ) : (
    <label
      className={cn(
        "relative flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-[18px] border-[1.5px] border-dashed border-[hsl(var(--chart-5))] bg-muted px-4 py-[26px] text-center transition-colors duration-200 hover:border-subtle hover:bg-secondary focus-within:border-subtle focus-within:shadow-focus",
        disabled && "pointer-events-none opacity-60"
      )}
    >
      <span className="flex h-[46px] w-[46px] items-center justify-center rounded-full bg-accent text-primary">
        <FileUp className="h-5 w-5" strokeWidth={1.75} />
      </span>
      <span>
        <span className="block text-[14.5px] font-medium text-foreground">{title}</span>
        <span className="mt-[3px] block text-[12.5px] text-muted-foreground">{hint}</span>
      </span>
      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
        aria-label={title}
        disabled={disabled}
        className="absolute inset-0 cursor-pointer opacity-0"
        onChange={(e) => onChange(e.target.files?.[0] || null)}
      />
    </label>
  );

export default FacturaUpload;
