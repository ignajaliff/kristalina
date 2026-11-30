import { ArrowRight, ChevronRight } from "lucide-react";
import StatusPill from "@/components/layout/StatusPill";
import { TIPO_EDIFICIO_LABEL } from "@/features/contratos/schema";
import { cn } from "@/lib/utils";
import { ETAPAS, datosPresupuesto, etapaDe, formatMonto, tipoYUnidades, ultimaFecha, type Etapa, type Registro } from "../registro";

interface RegistrosTableProps {
  registros: Registro[];
  onOpen: (registro: Registro) => void;
  /** Botón del paso siguiente de la fila. */
  onNext: (registro: Registro, etapa: Etapa) => void;
  /** El vendedor puede aceptar presupuestos, pero no controla firma ni instalación. */
  soloLectura: boolean;
}

const COLUMNAS = "grid-cols-[minmax(0,1fr)_150px_auto] xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_minmax(0,.9fr)_150px_120px_104px_210px]";

/** Tabla del CRM: una fila por presupuesto, con su etapa, una barrita de progreso y el botón del paso siguiente. */
const RegistrosTable = ({ registros, onOpen, onNext, soloLectura }: RegistrosTableProps) => (
  <div className="overflow-hidden rounded-card bg-card shadow-card">
    <div className={cn("hidden h-11 items-center gap-4 border-b border-line bg-muted px-[22px] text-[12.5px] font-medium text-muted-foreground xl:grid", COLUMNAS)}>
      <span>Comunidad</span>
      <span>Administrador</span>
      <span>Vendedor</span>
      <span>Etapa</span>
      <span>Presupuesto</span>
      <span>Última fecha</span>
      <span className="text-right">Próximo paso</span>
    </div>

    {registros.map((registro) => {
      const { quote } = registro;
      const etapa = etapaDe(registro);
      const meta = ETAPAS[etapa];
      const datos = datosPresupuesto(quote);
      const fecha = ultimaFecha(registro);
      // Aceptar lo puede hacer cualquiera; firma e instalación solo el administrador y con contrato creado.
      const accion = etapa === "enviado" ? (registro.tienePresupuesto ? meta.siguiente : null) : !soloLectura && registro.contrato ? meta.siguiente : null;

      return (
        <div
          key={registro.id}
          role="button"
          tabIndex={0}
          onClick={() => onOpen(registro)}
          onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && onOpen(registro)}
          className={cn(
            "grid cursor-pointer items-center gap-x-4 gap-y-2.5 border-b border-line px-4 py-3.5 transition-colors duration-200 last:border-b-0 hover:bg-muted focus-visible:bg-muted focus-visible:outline-none sm:px-[22px]",
            COLUMNAS
          )}
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-medium leading-[19px] text-foreground">{quote.communityname || "Sin nombre"}</p>
            <p className="mt-0.5 truncate text-[12.5px] leading-4 text-muted-foreground">{tipoYUnidades(quote, TIPO_EDIFICIO_LABEL)}</p>
          </div>
          <div className="hidden min-w-0 xl:block">
            <p className="truncate text-[13.5px] leading-[17px] text-foreground">{quote.adminname || "—"}</p>
            <p className="mt-0.5 truncate text-[12.5px] leading-4 text-muted-foreground">{quote.adminemail || "—"}</p>
          </div>
          <span className="hidden truncate text-[13.5px] text-subtle xl:block">{quote.vendedor || "Sin asignar"}</span>
          <div className="flex min-w-0 flex-col gap-1.5">
            <StatusPill tone={meta.tone} className="h-6 self-start px-[9px] text-xs">{meta.label}</StatusPill>
            <span className="flex w-24 gap-[3px]" role="img" aria-label={`Etapa ${meta.paso} de 4`}>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={cn("h-1 flex-1 rounded-full", i < meta.paso ? meta.barra : "bg-border")} />
              ))}
            </span>
          </div>
          <span className="hidden text-sm tabular-nums text-foreground xl:block">{formatMonto(datos.total, datos.moneda)}</span>
          <div className="hidden xl:block">
            <p className="whitespace-nowrap text-[13.5px] leading-[17px] text-foreground">{fecha.fecha}</p>
            <p className="mt-0.5 text-[12.5px] leading-4 text-muted-foreground">{fecha.label}</p>
          </div>
          <div className="col-span-3 flex items-center justify-end gap-2 sm:col-span-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (accion) onNext(registro, etapa);
                else onOpen(registro);
              }}
              className={cn(
                "flex h-[34px] items-center gap-1.5 whitespace-nowrap rounded-[11px] px-3 text-[13px] font-medium transition-[filter,border-color] duration-200",
                accion && etapa === "enviado"
                  ? "bg-primary text-primary-foreground shadow-glow-sm hover:brightness-110"
                  : "bg-card text-foreground shadow-[inset_0_0_0_1px_hsl(var(--input))] hover:shadow-[inset_0_0_0_1px_hsl(var(--foreground))]"
              )}
            >
              {accion ?? "Ver detalle"}
              <ArrowRight className="h-[13px] w-[13px]" strokeWidth={2} />
            </button>
            <ChevronRight className="h-[15px] w-[15px] shrink-0 text-faint" strokeWidth={2} aria-hidden />
          </div>
        </div>
      );
    })}
  </div>
);

export default RegistrosTable;
