import { Building2, ChevronRight, MapPin, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import StatusPill from "@/components/layout/StatusPill";
import { tipoEdificioLabel } from "@/features/prospectos/types";
import { estadoInfo } from "../estadoActual";
import { formatMonto, monedaDe } from "../formato";
import type { EdificioListItem } from "../hooks/useEdificios";

interface EdificioCardProps {
  item: EdificioListItem;
  /** Estado actual ya calculado (el del próximo pago pendiente). */
  estado: string;
  /** Retraso de la animación de entrada (ms). */
  delay?: number;
}

/** Tarjeta de un edificio en la lista: estado, dirección, administrador, renting y avance de pagos. */
const EdificioCard = ({ item, estado, delay = 0 }: EdificioCardProps) => {
  const info = estadoInfo(estado);
  const pagos = Array.isArray(item.pagos) ? item.pagos : [];
  const pagados = pagos.filter((p) => p.pagado).length;
  const avance = pagos.length > 0 ? (pagados / pagos.length) * 100 : 0;
  const tipo = [
    item.buildingtype ? tipoEdificioLabel(item.buildingtype) : "Edificio",
    item.units && item.units > 1 ? `${item.units} unidades` : null,
    item.comuna,
  ].filter(Boolean).join(" · ");
  const direccion = [item.buildingaddress, item.comuna].filter(Boolean).join(", ");

  return (
    <Link
      to={`/admin/edificios/${item.id}`}
      style={{ animationDelay: `${delay}ms` }}
      className="flex animate-enter flex-col gap-3.5 rounded-card bg-card px-[18px] pb-4 pt-[18px] shadow-card transition-[box-shadow,transform] duration-200 ease-kr hover:-translate-y-0.5 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-accent text-primary">
          <Building2 className="h-5 w-5" strokeWidth={1.6} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15.5px] font-medium leading-5 text-foreground">{item.communityname || "Sin nombre"}</h3>
          <p className="mt-0.5 truncate text-[12.5px] text-muted-foreground">{tipo}</p>
        </div>
        <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-faint" strokeWidth={2} />
      </div>

      <StatusPill tone={info.tone} dot className="h-[26px] self-start">{info.label}</StatusPill>

      <div className="flex flex-col gap-[7px] text-[13px] text-subtle">
        <span className="flex min-w-0 items-center gap-2">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-faint" strokeWidth={1.75} />
          <span className="truncate">{direccion || "Sin dirección"}</span>
        </span>
        <span className="flex min-w-0 items-center gap-2">
          <UserRound className="h-3.5 w-3.5 shrink-0 text-faint" strokeWidth={1.75} />
          <span className="truncate">{item.adminname || "Sin administrador"}</span>
        </span>
      </div>

      <div className="mt-auto flex items-end justify-between gap-2.5 border-t border-rail pt-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Renting mensual</p>
          <p className="mt-0.5 truncate text-xl leading-[1.1] tracking-[-0.03em] tabular-nums text-foreground">
            {item.monto_renting != null ? `${formatMonto(monedaDe(item), item.monto_renting)} /mes` : "—"}
          </p>
        </div>
        {pagos.length > 0 && (
          <div className="flex min-w-[110px] flex-col items-end gap-1.5">
            <span className="text-xs tabular-nums text-muted-foreground">{pagados} de {pagos.length} pagos</span>
            <span className="block h-1.5 w-[110px] overflow-hidden rounded-full bg-rail" role="progressbar" aria-valuemin={0} aria-valuemax={pagos.length} aria-valuenow={pagados} aria-label="Pagos realizados">
              <span className="block h-full rounded-full bg-state-paid" style={{ width: `${avance}%` }} />
            </span>
          </div>
        )}
      </div>
    </Link>
  );
};

export default EdificioCard;
