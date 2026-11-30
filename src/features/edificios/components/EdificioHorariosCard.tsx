import { memo } from "react";
import { Wrench } from "lucide-react";
import SectionCard from "@/components/layout/SectionCard";
import type { Edificio } from "../hooks/useEdificio";
import { useHorariosAutosave, type ColumnaHorarios, type EstadoGuardado } from "../hooks/useHorariosAutosave";

const TIME_OPTIONS = [
  "00.00 AM", "01.00 AM", "02.00 AM", "03.00 AM", "04.00 AM", "05.00 AM",
  "06.00 AM", "07.00 AM", "08.00 AM", "09.00 AM", "10.00 AM", "11.00 AM",
  "12.00 PM", "01.00 PM", "02.00 PM", "03.00 PM", "04.00 PM", "05.00 PM",
  "06.00 PM", "07.00 PM", "08.00 PM", "09.00 PM", "10.00 PM", "11.00 PM",
];

const parseTimeRange = (value: string): [string, string] => {
  if (!value) return ["", ""];
  if (value.includes(" - ")) {
    const parts = value.split(" - ");
    return [parts[0]?.trim() || "", parts[1]?.trim() || ""];
  }
  // Valor parcial (solo el inicio)
  const trimmed = value.trim();
  if (TIME_OPTIONS.includes(trimmed)) return [trimmed, ""];
  return ["", ""];
};

const CONTROL = "h-8 min-w-0 rounded-[9px] border border-border bg-muted text-foreground outline-none transition-[border-color,background-color] duration-200 focus:border-subtle focus:bg-card";
const COLS = "grid grid-cols-[minmax(0,.75fr)_minmax(0,1.25fr)_minmax(0,1.25fr)] items-center gap-2.5";

// Usa <select> NATIVOS (no Radix) a propósito: la tabla tiene decenas de estos
// y los Select de Radix son muy pesados de montar (causaban lag al entrar).
const TimeRangeCell = memo(({ value, onChange, label }: { value: string; onChange: (val: string) => void; label: string }) => {
  const [from, to] = parseTimeRange(value);
  const handleChange = (side: "from" | "to", val: string) => {
    const newFrom = side === "from" ? val : from;
    const newTo = side === "to" ? val : to;
    // Siempre se guarda con el separador para que parseTimeRange lo pueda leer
    onChange(`${newFrom || ""} - ${newTo || ""}`);
  };
  return (
    <div className="flex min-w-0 items-center gap-1">
      <select value={from || ""} onChange={(e) => handleChange("from", e.target.value)} aria-label={`${label} desde`} className={`${CONTROL} flex-1 px-1.5 text-[12.5px] tabular-nums`}>
        <option value="" disabled>Inicio</option>
        {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>
      <span className="shrink-0 text-xs text-faint">–</span>
      <select value={to || ""} onChange={(e) => handleChange("to", e.target.value)} aria-label={`${label} hasta`} className={`${CONTROL} flex-1 px-1.5 text-[12.5px] tabular-nums`}>
        <option value="" disabled>Fin</option>
        {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>
    </div>
  );
});
TimeRangeCell.displayName = "TimeRangeCell";

const TEXTO_ESTADO: Record<EstadoGuardado, string> = {
  idle: "Horarios de funcionamiento · guardado automático",
  saving: "Guardando…",
  saved: "Cambios guardados",
  error: "No se pudo guardar. Vuelve a intentarlo.",
};

interface EdificioHorariosCardProps {
  item: Edificio;
  columna: ColumnaHorarios;
  title: string;
}

/** Tabla editable Item / Horario activo / Horario reposo que se guarda sola (Sala de bombas, Torre de enfriamiento). */
const EdificioHorariosCard = ({ item, columna, title }: EdificioHorariosCardProps) => {
  const { filas, estado, actualizar } = useHorariosAutosave(item, columna);

  return (
    <SectionCard
      icon={Wrench}
      title={title}
      description={<span role="status" className={estado === "error" ? "text-destructive" : undefined}>{TEXTO_ESTADO[estado]}</span>}
    >
      <div className="overflow-x-auto rounded-[14px] shadow-[inset_0_0_0_1px_hsl(var(--line))]">
        <div className="min-w-[520px]">
          <div className={`${COLS} h-[34px] bg-muted px-3 text-xs font-medium text-muted-foreground`}>
            <span>Item</span>
            <span>Horario activo</span>
            <span>Horario reposo</span>
          </div>
          {filas.map((row, i) => (
            <div key={i} className={`${COLS} border-t border-rail px-3 py-1.5`}>
              <input
                value={row.item}
                onChange={(e) => actualizar(i, "item", e.target.value)}
                placeholder={`Item ${i + 1}`}
                aria-label={`Item ${i + 1}`}
                className={`${CONTROL} w-full px-2.5 text-[13px]`}
              />
              <TimeRangeCell value={row.horario_activo} onChange={(v) => actualizar(i, "horario_activo", v)} label={`Horario activo del item ${i + 1}`} />
              <TimeRangeCell value={row.horario_reposo} onChange={(v) => actualizar(i, "horario_reposo", v)} label={`Horario reposo del item ${i + 1}`} />
            </div>
          ))}
        </div>
      </div>
    </SectionCard>
  );
};

export default EdificioHorariosCard;
