import { Link, useNavigate } from "react-router-dom";
import { Check, ChevronRight, FileText, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { FacturaEmailStatus } from "../emailStatusStore";
import { estadoUi } from "../estadoUi";
import { formatFechaCorta, formatMonto } from "../format";
import { diasDesde, type FilaPago } from "../resumenMes";
import EstadoPagoBadge from "./EstadoPagoBadge";

/** Tabla ancha desde 1340px; debajo, cada fila se apila (comunidad, estado y acción). */
const COLS =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3.5 gap-y-2.5 sm:grid-cols-[minmax(0,1fr)_auto_auto] min-[1340px]:grid-cols-[minmax(0,1.9fr)_110px_120px_140px_minmax(0,1fr)_170px]";
const SOLO_ANCHO = "hidden min-[1340px]:block";

const metodoLabel = (metodo: string | null) => (metodo === "Emisión de Factura" ? "Emisión de factura" : metodo || "Inmediato");

const EmailStatus = ({ status }: { status: FacturaEmailStatus }) => (
  <span
    className={cn(
      "flex items-center gap-[5px] text-xs",
      status === "sending" && "text-muted-foreground",
      status === "sent" && "text-success",
      status === "error" && "text-destructive"
    )}
  >
    {status === "sending" && <Loader2 className="h-3 w-3 animate-spin" />}
    {status === "sent" && <Check className="h-3 w-3" strokeWidth={2.5} />}
    {status === "error" && <XCircle className="h-3 w-3" />}
    {status === "sending" ? "Enviando email…" : status === "sent" ? "Email enviado" : "Email no enviado"}
  </span>
);

interface PagosTableProps {
  filas: FilaPago[];
  emailStatusById: Record<string, FacturaEmailStatus>;
  /** Edificio cuyo pago se acaba de confirmar: su fila se ilumina en verde. */
  justPaidId?: string | null;
}

/** Lista de edificios del período: fila verde si pagó, roja si está vencida, y un solo botón según el estado. */
const PagosTable = ({ filas, emailStatusById, justPaidId }: PagosTableProps) => {
  const navigate = useNavigate();

  return (
    <div className="overflow-hidden rounded-card bg-card shadow-card">
      <div className={cn(COLS, "hidden h-11 border-b border-line bg-muted px-[22px] text-[12.5px] font-medium text-muted-foreground min-[1340px]:grid")}>
        <span>Comunidad</span>
        <span>Renting</span>
        <span>Pago</span>
        <span>Método</span>
        <span>Estado</span>
        <span className="text-right">Acción</span>
      </div>

      {filas.length === 0 && (
        <div className="px-6 py-14 text-center">
          <p className="text-base font-medium text-foreground">No se encontraron edificios</p>
          <p className="mt-1 text-sm text-muted-foreground">Intenta ajustar los filtros de búsqueda.</p>
        </div>
      )}

      <ul>
        {filas.map(({ item, pago, estadoDisplay }) => {
          const clave = estadoUi(estadoDisplay).clave;
          const pagado = clave === "paid";
          const vencido = clave === "over";
          const dias = vencido && pago ? diasDesde(pago.fecha_pago) : 0;
          const renting = formatMonto(item, item.monto_renting);
          const fecha = pago ? formatFechaCorta(pago.fecha_pago) : "—";
          const detalleMes = !pago
            ? "—"
            : vencido
              ? dias === 0
                ? "Vence hoy"
                : `Venció hace ${dias} ${dias === 1 ? "día" : "días"}`
              : pagado
                ? `Mes ${pago.mes} · pagado`
                : `Mes ${pago.mes}`;
          const emitir = estadoDisplay === "Factura no Emitida" && !!pago;
          const confirmar = (estadoDisplay === "En fecha/No pagado" || estadoDisplay === "Factura Emitida") && !!pago;

          return (
            <li
              key={item.id}
              className={cn(
                COLS,
                "relative border-b px-4 py-[13px] transition-colors duration-300 last:border-b-0 sm:px-[22px]",
                pagado && "border-[hsl(var(--state-paid)/0.18)] bg-success-soft/60 hover:bg-success-soft",
                vencido && "border-[hsl(var(--state-overdue)/0.16)] bg-destructive-soft/60 hover:bg-destructive-soft",
                !pagado && !vencido && "border-line bg-card hover:bg-muted",
                justPaidId === item.id && "animate-paid"
              )}
            >
              <div className="col-span-2 min-w-0 sm:col-span-1">
                <Link
                  to={`/admin/gestion/${item.id}/editar`}
                  className="block truncate text-sm font-medium leading-[19px] text-foreground outline-none after:absolute after:inset-0 focus-visible:underline"
                >
                  {item.communityname || "Sin nombre"}
                </Link>
                <p className="mt-0.5 truncate text-[12.5px] text-muted-foreground">
                  {[item.adminname, item.buildingaddress].filter(Boolean).join(" · ") || "—"}
                </p>
                <p className={cn("mt-1 truncate text-[12.5px] min-[1340px]:hidden", vencido ? "text-destructive" : pagado ? "text-success" : "text-subtle")}>
                  <span className="font-medium tabular-nums text-foreground">{renting}</span> · {fecha} · {detalleMes}
                </p>
              </div>

              <span className={cn(SOLO_ANCHO, "text-sm font-medium tabular-nums text-foreground")}>{renting}</span>

              <div className={SOLO_ANCHO}>
                <p className={cn("whitespace-nowrap text-[13.5px]", vencido ? "font-medium text-destructive" : pagado ? "font-medium text-success" : "text-foreground")}>{fecha}</p>
                <p className={cn("mt-0.5 whitespace-nowrap text-[12.5px]", vencido ? "font-medium text-destructive" : pagado ? "text-success" : "text-muted-foreground")}>
                  {detalleMes}
                </p>
              </div>

              <span className={SOLO_ANCHO}>
                <span className="inline-flex h-6 items-center whitespace-nowrap rounded-full px-[9px] text-xs text-subtle shadow-[inset_0_0_0_1px_hsl(var(--input))]">
                  {metodoLabel(item.metodo_cobro)}
                </span>
              </span>

              <div className="flex min-w-0 flex-col items-start gap-1">
                <EstadoPagoBadge estado={estadoDisplay} />
                {emailStatusById[item.id] && <EmailStatus status={emailStatusById[item.id]} />}
              </div>

              <div className="flex items-center justify-end gap-2">
                {emitir && (
                  <Button
                    variant="warning"
                    size="sm"
                    onClick={() => navigate(`/admin/gestion/${item.id}/pagos/${pago.mes}/emitir-factura`)}
                    className="relative z-10 h-[34px] gap-1.5 rounded-[11px] px-[13px] text-[13px] shadow-[0_8px_18px_-10px_hsl(var(--warning))] [&_svg]:size-3.5"
                  >
                    <FileText strokeWidth={2} />
                    Emitir factura
                  </Button>
                )}
                {confirmar && (
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => navigate(`/admin/gestion/${item.id}/pagos/${pago.mes}/confirmar`)}
                    className="relative z-10 h-[34px] gap-1.5 rounded-[11px] px-[13px] text-[13px] shadow-[0_8px_18px_-10px_hsl(var(--success))] [&_svg]:size-3.5"
                  >
                    <Check strokeWidth={2} />
                    Confirmar pago
                  </Button>
                )}
                {!emitir && !confirmar && pagado && (
                  <span className="flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium text-success">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    Pagado
                  </span>
                )}
                {!emitir && !confirmar && clave === "wait" && <span className="whitespace-nowrap text-[13px] text-faint">Aún no vence</span>}
                <ChevronRight className="h-4 w-4 shrink-0 text-faint" strokeWidth={2} aria-hidden />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default PagosTable;
