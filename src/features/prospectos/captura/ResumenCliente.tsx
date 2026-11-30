import { Building } from "lucide-react";
import { cn } from "@/lib/utils";
import { tipoCaptura, type BuildingType, type CapturaValues } from "./schema";

// Degradado del servicio activo con una luz clara arriba a la derecha (solo tokens).
const CABECERA_BG = {
  backgroundImage:
    "radial-gradient(120% 140% at 100% 0%, hsl(var(--brand-from) / 0.85) 0%, hsl(var(--brand-from) / 0) 55%), linear-gradient(135deg, hsl(var(--foreground) / 0.35) 0%, hsl(var(--foreground) / 0) 60%)",
};

interface ResumenClienteProps {
  values: Partial<CapturaValues>;
  type: BuildingType | null;
  vendedor?: string;
  className?: string;
}

const lleno = (v: unknown) => v !== undefined && v !== null && String(v).trim() !== "";

/** Resumen en vivo del cliente que se está cargando (columna derecha en pantallas anchas). */
const ResumenCliente = ({ values, type, vendedor, className }: ResumenClienteProps) => {
  const tipo = tipoCaptura(type);
  const Icono = tipo?.icon ?? Building;
  const ats = values.additionalATs ?? [];
  const grupos: { titulo: string; filas: [string, unknown][] }[] = [
    {
      titulo: "Administrador",
      filas: [
        ["Nombre", values.adminName],
        ["Correo", values.adminEmail],
        ["Empresa", values.managementCompany],
        ...(ats.length ? ([["Otros AT", ats.map((a) => a?.name).filter(Boolean).join(", ")]] as [string, unknown][]) : []),
      ],
    },
    {
      titulo: "Edificio",
      filas: [
        ["Dirección", values.buildingAddress],
        ["Comuna", values.comuna],
        ["Región", values.region],
        ...(type === "Condominio" || !type ? ([["Unidades", values.units || ""]] as [string, unknown][]) : []),
        ["Contacto", values.nombrePortero],
      ],
    },
  ];

  return (
    <aside aria-label="Resumen del cliente" className={cn("overflow-hidden rounded-panel bg-card shadow-card", className)}>
      <div className="bg-primary px-5 pb-5 pt-[18px] text-primary-foreground transition-colors duration-300" style={CABECERA_BG}>
        <div className="flex items-center justify-between gap-2.5">
          <span className="text-[12.5px] font-medium text-primary-foreground/90">Resumen del cliente</span>
          <span className="flex h-6 items-center rounded-full border border-primary-foreground/30 bg-primary-foreground/20 px-2.5 text-xs font-medium">Primer contacto</span>
        </div>
        <p className={cn("mt-4 break-words text-[21px] font-medium leading-[26px] tracking-[-0.02em] transition-opacity duration-300", !lleno(values.communityName) && "opacity-60")}>
          {lleno(values.communityName) ? values.communityName : "Nombre del edificio"}
        </p>
        <div className="mt-2.5 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-primary-foreground/20">
            <Icono className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <span className="text-[13.5px] text-primary-foreground/95">{tipo?.label ?? "Tipo sin elegir"}</span>
        </div>
      </div>

      <div className="px-5 pb-4 pt-1.5">
        {grupos.map((g) => (
          <div key={g.titulo} className="border-b border-rail py-3">
            <p className="mb-2 text-[12.5px] font-medium text-primary">{g.titulo}</p>
            <dl>
              {g.filas.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3.5 py-1 text-[13.5px] leading-[19px]">
                  <dt className="shrink-0 text-muted-foreground">{k}</dt>
                  <dd className={cn("break-words text-right transition-colors duration-300", lleno(v) ? "text-foreground" : "text-faint")}>{lleno(v) ? String(v) : "—"}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
        {vendedor && (
          <p className="mt-3 text-[12.5px] leading-[17px] text-muted-foreground">
            Vendedor: <span className="text-foreground">{vendedor}</span>
          </p>
        )}
      </div>
    </aside>
  );
};

export default ResumenCliente;
