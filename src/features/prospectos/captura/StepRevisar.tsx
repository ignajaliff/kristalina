import { Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CapturaValues } from "./schema";

interface StepRevisarProps {
  values: Partial<CapturaValues>;
  /** Nombre en singular del tipo elegido. */
  tipo: string;
  showUnits: boolean;
  /** Vuelve al paso indicado (1 a 3) para corregir. */
  onEdit: (step: number) => void;
}

const lleno = (v: unknown) => v !== undefined && v !== null && String(v).trim() !== "";

/** Paso 4: resumen de todo lo cargado antes de guardar, con un "Editar" por bloque. */
const StepRevisar = ({ values, tipo, showUnits, onEdit }: StepRevisarProps) => {
  const otrosAT = (values.additionalATs ?? []).map((a) => a?.name).filter(Boolean).join(", ");
  const grupos: { titulo: string; paso: number; filas: [string, unknown][] }[] = [
    { titulo: "Tipo de edificio", paso: 1, filas: [["Tipo", tipo]] },
    {
      titulo: "Administrador",
      paso: 2,
      filas: [["Nombre", values.adminName], ["Correo", values.adminEmail], ["Empresa administradora", values.managementCompany], ["Otros AT", otrosAT]],
    },
    {
      titulo: `Datos del ${tipo.toLowerCase()}`,
      paso: 3,
      filas: [
        ["Nombre de la comunidad o edificio", values.communityName],
        ["Dirección", values.buildingAddress],
        ["Comuna", values.comuna],
        ["Región", values.region],
        ...(showUnits ? ([["Cantidad de unidades", values.units || ""]] as [string, unknown][]) : []),
        ["Contacto", values.nombrePortero],
        ["Notas adicionales", values.notas],
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-3.5">
      {grupos.map((g) => (
        <section key={g.titulo} className="rounded-[18px] border border-line bg-muted px-[18px] py-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-medium text-foreground">{g.titulo}</h3>
            <button
              type="button"
              onClick={() => onEdit(g.paso)}
              aria-label={`Editar ${g.titulo.toLowerCase()}`}
              className="flex h-8 items-center gap-1.5 rounded-full border border-input bg-card px-3 text-[13px] font-medium text-primary transition-colors duration-200 hover:border-faint"
            >
              <Pencil className="h-[13px] w-[13px]" strokeWidth={2} />
              Editar
            </button>
          </div>
          <dl className="grid grid-cols-1 gap-x-5 gap-y-3 md:grid-cols-2">
            {g.filas.map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-[12.5px] leading-[17px] text-muted-foreground">{k}</dt>
                <dd className={cn("mt-0.5 break-words text-sm leading-5", lleno(v) ? "text-foreground" : "text-faint")}>{lleno(v) ? String(v) : "Sin completar"}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
};

export default StepRevisar;
