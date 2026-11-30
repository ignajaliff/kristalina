import { Link } from "react-router-dom";
import { ChevronRight, CircleCheckBig } from "lucide-react";
import { cn } from "@/lib/utils";
import { plural } from "../format";
import { COLOR_GLOBAL, type AvisoUrgente, type Urgencia } from "../global";

const URGENCIA: Record<Urgencia, { label: string; className: string }> = {
  alta: { label: "Urgencia alta", className: "text-destructive" },
  media: { label: "Urgencia media", className: "text-warning" },
  baja: { label: "Urgencia baja", className: "text-subtle" },
};

/** Avisos de los tres servicios ordenados por urgencia, cada uno con el color de su servicio. */
const AvisosUrgentesCard = ({ avisos, className }: { avisos: AvisoUrgente[]; className?: string }) => {
  const altas = avisos.filter((a) => a.urgencia === "alta").length;

  return (
    <section className={cn("flex min-w-0 animate-enter flex-col rounded-panel bg-card px-[22px] pb-2.5 pt-5 shadow-card", className)} style={{ animationDelay: "120ms" }}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-[17px] font-medium leading-[22px] tracking-[-0.01em]">Avisos urgentes</h2>
          <p className="text-[13px] leading-[18px] text-muted-foreground">Lo que hay que atender primero, por servicio</p>
        </div>
        <span className={cn("flex h-[26px] shrink-0 items-center rounded-full px-2.5 text-[12.5px] font-medium", altas > 0 ? "bg-destructive-soft text-destructive" : "bg-success-soft text-success")}>
          {altas > 0 ? `${altas} ${plural(altas, "urgente", "urgentes")}` : "Sin urgentes"}
        </span>
      </div>

      {avisos.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success">
            <CircleCheckBig className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <p className="text-sm font-medium">Sin avisos pendientes</p>
          <p className="max-w-[32ch] text-pretty text-[13px] text-muted-foreground">No hay pagos vencidos, facturas por emitir ni presupuestos sin respuesta.</p>
        </div>
      ) : (
        <ul className="mt-2 flex flex-col">
          {avisos.map((a, i) => (
            <li key={a.id} className="animate-slide-in" style={{ animationDelay: `${200 + i * 60}ms` }}>
              <Link to={a.to} className="-mx-2.5 flex items-center gap-3 rounded-[14px] p-2.5 text-foreground transition-colors duration-200 hover:bg-muted">
                <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] text-primary-foreground", COLOR_GLOBAL[a.servicio.id].marca)}>
                  <a.icono className="h-[17px] w-[17px]" strokeWidth={1.75} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-px">
                  <span className="flex items-center gap-1.5 text-xs leading-4">
                    <span className={cn("font-medium", COLOR_GLOBAL[a.servicio.id].texto)}>{a.servicio.nombre}</span>
                    <span className="text-faint">·</span>
                    <span className={cn("font-medium", URGENCIA[a.urgencia].className)}>{URGENCIA[a.urgencia].label}</span>
                  </span>
                  <span className="truncate text-sm font-medium leading-[19px]">{a.titulo}</span>
                  <span className="truncate text-[12.5px] leading-[17px] text-muted-foreground">{a.detalle}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-faint" strokeWidth={2} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default AvisosUrgentesCard;
