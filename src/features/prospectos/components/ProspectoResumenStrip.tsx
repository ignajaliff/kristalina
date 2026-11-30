import { cn } from "@/lib/utils";
import { gradServicioClass } from "../styles";
import { tipoEdificioLabel, type Prospecto } from "../types";

/** Franja con el degradado del servicio: comunidad, ubicación y administrador del prospecto (solo lectura). */
const ProspectoResumenStrip = ({ prospecto }: { prospecto: Prospecto }) => {
  const info = [
    {
      label: "Comunidad",
      value: prospecto.communityname,
      hint: `${tipoEdificioLabel(prospecto.buildingtype)}${prospecto.units ? ` · ${prospecto.units} unidades` : ""}`,
    },
    {
      label: "Ubicación",
      value: prospecto.buildingaddress || "Sin dirección",
      hint: [prospecto.comuna, prospecto.region].filter(Boolean).join(", ") || "—",
    },
    { label: "Administrador", value: prospecto.adminname || "—", hint: prospecto.adminemail || "Sin email" },
  ];

  return (
    <div className={cn("shrink-0 overflow-hidden rounded-card", gradServicioClass)}>
      <dl className="grid grid-cols-1 gap-px bg-primary-foreground/15 md:grid-cols-3">
        {info.map((item) => (
          <div key={item.label} className="min-w-0 bg-[hsl(var(--foreground)/0.14)] px-5 py-3.5">
            <dt className="text-[12.5px] text-primary-foreground/80">{item.label}</dt>
            <dd className="mt-[3px] truncate text-[15px] font-medium" title={item.value}>
              {item.value}
            </dd>
            <dd className="mt-0.5 truncate text-[12.5px] text-primary-foreground/85" title={item.hint}>
              {item.hint}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default ProspectoResumenStrip;
