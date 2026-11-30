import { useEffect, useMemo, useRef } from "react";
import { ImagePlus, X } from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════
// Selector de imágenes del reporte: cantidad libre, en grilla ordenada.
// Cada foto muestra su número (el mismo orden que tendrá en el PDF) y se
// puede quitar individualmente.
// ═══════════════════════════════════════════════════════════════════════
const ImagesPicker = ({ files, onChange }: { files: File[]; onChange: (f: File[]) => void }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const previews = useMemo(() => files.map(f => URL.createObjectURL(f)), [files]);
  useEffect(() => () => { previews.forEach(u => URL.revokeObjectURL(u)); }, [previews]);

  const addFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    onChange([...files, ...Array.from(list)]);
    if (inputRef.current) inputRef.current.value = "";
  };
  const removeAt = (i: number) => onChange(files.filter((_, idx) => idx !== i));

  return (
    <div className="flex flex-col gap-3">
      <label className="relative flex cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-[hsl(var(--chart-5))] px-3.5 py-3 transition-colors duration-200 focus-within:border-subtle hover:border-primary hover:bg-accent">
        <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-accent text-primary">
          <ImagePlus className="h-[17px] w-[17px]" strokeWidth={1.75} />
        </span>
        <span>
          <span className="block text-sm font-medium text-foreground">{files.length === 0 ? "Agregar fotos" : "Agregar más fotos"}</span>
          <span className="block text-[12.5px] text-muted-foreground">Sin límite · se comprimen automáticamente</span>
        </span>
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          multiple
          aria-label="Agregar fotos"
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={e => addFiles(e.target.files)}
        />
      </label>

      {files.length > 0 && (
        <>
          <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
            {files.map((file, i) => (
              <li key={`${file.name}-${file.lastModified}-${i}`} className="relative aspect-square animate-pop overflow-hidden rounded-xl bg-rail">
                <img src={previews[i]} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
                <span className="absolute left-[5px] top-[5px] flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-foreground/70 px-[5px] text-[11px] tabular-nums text-card">
                  {i + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeAt(i)}
                  aria-label={`Quitar foto ${i + 1}`}
                  className="absolute right-1 top-1 flex h-[22px] w-[22px] items-center justify-center rounded-full bg-card/90 text-foreground transition-colors hover:bg-card"
                >
                  <X className="h-3 w-3" strokeWidth={2.5} />
                </button>
              </li>
            ))}
          </ul>
          <p className="text-[12.5px] text-muted-foreground">
            {files.length} {files.length === 1 ? "foto" : "fotos"} · aparecerán en el PDF en este mismo orden
          </p>
        </>
      )}
    </div>
  );
};

export default ImagesPicker;
