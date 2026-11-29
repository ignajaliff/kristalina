import { useEffect, useMemo, useRef } from "react";
import { Upload } from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════
// Selector de imágenes del reporte: cantidad libre, en grilla ordenada.
// Cada foto muestra su número (el mismo orden que tendrá en el PDF) y se
// puede quitar individualmente; el botón "Agregar" siempre queda al final.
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
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp"
        multiple
        className="hidden"
        onChange={e => addFiles(e.target.files)}
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {files.map((file, i) => (
          <div
            key={`${file.name}-${file.lastModified}-${i}`}
            className="relative group border border-border rounded-lg overflow-hidden bg-muted/50"
          >
            <img src={previews[i]} alt={`Imagen ${i + 1}`} className="w-full aspect-[4/3] object-cover" />
            <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/60 text-white text-xs font-semibold">
              {i + 1}
            </span>
            <button
              type="button"
              onClick={() => removeAt(i)}
              className="absolute top-1.5 right-1.5 h-6 w-6 flex items-center justify-center rounded-md bg-black/60 text-white text-xs font-semibold hover:bg-black/80 transition-colors"
              aria-label={`Quitar imagen ${i + 1}`}
            >
              ✕
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full aspect-[4/3] flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-border rounded-lg text-muted-foreground hover:border-primary hover:text-primary hover:bg-muted/50 transition-colors"
        >
          <Upload className="h-5 w-5" />
          <span className="text-xs font-semibold">{files.length === 0 ? "Agregar imágenes" : "Agregar más"}</span>
        </button>
      </div>
      {files.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {files.length} imagen{files.length !== 1 ? "es" : ""} · aparecerán en el PDF en este mismo orden
        </p>
      )}
    </div>
  );
};

export default ImagesPicker;
