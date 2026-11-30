import { Building2, CircleCheckBig, Send, UserPlus, Wallet, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { haceCorto } from "../format";
import type { Actividad, ActividadIcono, ActividadTono } from "../hooks/useDashboardData";

const ICONO: Record<ActividadIcono, LucideIcon> = { prospecto: UserPlus, enviado: Send, aceptado: CircleCheckBig, pago: Wallet, registro: Building2 };

const TONO: Record<ActividadTono, string> = {
  primary: "bg-accent text-primary",
  success: "bg-success-soft text-success",
  muted: "bg-rail text-subtle",
};

interface ActividadCardProps {
  actividades?: Actividad[];
  titulo?: string;
  descripcion?: string;
  vacio?: string;
  className?: string;
  style?: React.CSSProperties;
}

/** Últimos movimientos: icono, nombre del cliente, tipo de movimiento y hace cuánto. */
const ActividadCard = ({
  actividades = [],
  titulo = "Actividad reciente",
  descripcion = "Últimos movimientos de prospectos, presupuestos y pagos",
  vacio = "Sin actividad registrada",
  className,
  style,
}: ActividadCardProps) => (
  <section style={style} className={cn("min-w-0 animate-enter rounded-card bg-card px-[22px] pb-3 pt-5 shadow-card", className)}>
    <div className="flex flex-col gap-1">
      <h2 className="text-[17px] font-medium leading-[22px] tracking-[-0.01em]">{titulo}</h2>
      <p className="text-[13px] leading-[18px] text-muted-foreground">{descripcion}</p>
    </div>
    {actividades.length === 0 ? (
      <p className="py-12 text-center text-sm text-muted-foreground">{vacio}</p>
    ) : (
      <ul className="mt-2.5 flex flex-col">
        {actividades.map((a) => {
          const Icon = ICONO[a.icono];
          return (
            <li key={a.id} className="-mx-2.5 flex items-center gap-3 rounded-[14px] p-2.5 transition-colors duration-200 hover:bg-muted">
              <span className={cn("flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full", TONO[a.tono])}>
                <Icon className="h-[17px] w-[17px]" strokeWidth={1.75} />
              </span>
              <p className="min-w-0 flex-1 truncate text-sm font-medium leading-[19px]">{a.detalle}</p>
              <span className={cn("hidden h-[26px] shrink-0 items-center rounded-full px-2.5 text-[12.5px] font-medium md:inline-flex", TONO[a.tono])}>{a.titulo}</span>
              <span className="w-[76px] shrink-0 text-right text-[12.5px] tabular-nums text-muted-foreground">{haceCorto(a.timestamp)}</span>
            </li>
          );
        })}
      </ul>
    )}
  </section>
);

export default ActividadCard;
