import { Check, ClipboardCheck, Download, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageState from "@/components/layout/PageState";
import SectionCard from "@/components/layout/SectionCard";
import StatusPill, { type PillTone } from "@/components/layout/StatusPill";
import { cn } from "@/lib/utils";
import { fechaCorta, fechaReporte } from "../formato";
import type { Edificio } from "../hooks/useEdificio";
import { datosDeReporte, useReportesEdificio } from "../hooks/useReportesEdificio";
import { descargarReportePdf } from "../reportes/descargarReporte";
import { useReporteEmailStatus, type EmailStatus } from "../reportes/emailStatusStore";
import { parseContactos } from "../reportes/reporteEmail";
import EdificioHorariosCard from "./EdificioHorariosCard";
import EdificioKpi from "./EdificioKpi";

const tonoEfectividad = (efectividad?: string): { tone: PillTone; text: string } =>
  efectividad === "Efectiva" ? { tone: "success", text: "text-success" }
    : efectividad === "En observación" ? { tone: "warning", text: "text-warning" }
      : efectividad ? { tone: "danger", text: "text-destructive" }
        : { tone: "neutral", text: "text-foreground" };

// Solo se conoce el envío de los reportes creados en esta sesión.
const EstadoEmail = ({ status }: { status?: EmailStatus }) => {
  if (status === "sending") return <p className="mt-[3px] flex items-center gap-1.5 text-[12.5px] text-muted-foreground"><Loader2 className="h-3 w-3 animate-spin" /> Enviando email…</p>;
  if (status === "sent") return <p className="mt-[3px] flex items-center gap-1.5 text-[12.5px] text-success"><Check className="h-3 w-3" strokeWidth={2.5} /> Enviado por email</p>;
  if (status === "error") return <p className="mt-[3px] text-[12.5px] text-destructive">Falló el envío por email</p>;
  return null;
};

interface EdificioReportesTabProps {
  item: Edificio;
  /** Navega a otra página (pasa por el aviso de cambios sin guardar). */
  onNavigate: (to: string) => void;
}

/** Pestaña Reportes: resumen del último reporte, lista de reportes y tablas de horarios. */
const EdificioReportesTab = ({ item, onNavigate }: EdificioReportesTabProps) => {
  const { data: reportes, isLoading, isError } = useReportesEdificio(item.id);
  // Estado del envío de email por reporte (solo para los creados en esta sesión).
  const emailStatusById = useReporteEmailStatus();

  const hasTorreEnfriamiento = (item.data_presupuesto as { datos_presupuesto?: { torre_enfriamiento?: boolean } } | null)?.datos_presupuesto?.torre_enfriamiento === true;
  const total = reportes?.length ?? 0;
  const contactos = parseContactos(item.contacto_automatizaciones).length;
  const destino = contactos > 0 ? `a ${contactos} ${contactos === 1 ? "contacto" : "contactos"}` : "al administrador";
  const ultimo = reportes?.[0];
  const datosUltimo = ultimo ? datosDeReporte(ultimo) : null;

  return (
    <div className="space-y-4">
      <SectionCard
        icon={ClipboardCheck}
        title="Reportes generados"
        description={isLoading ? "Cargando…" : `${total} ${total === 1 ? "reporte" : "reportes"} · se envían ${destino}`}
        actions={
          <Button type="button" size="sm" onClick={() => onNavigate(`/admin/edificios/${item.id}/reportes/nuevo`)} className="h-[38px] shrink-0 gap-[7px] shadow-glow-sm">
            <Plus strokeWidth={2.25} /> Nuevo reporte
          </Button>
        }
      >
        {isLoading ? (
          <PageState variant="loading" title="Cargando reportes..." className="py-10" />
        ) : isError ? (
          <p role="alert" className="rounded-2xl bg-destructive-soft px-4 py-8 text-center text-[13.5px] text-destructive">No se pudieron cargar los reportes. Recarga la página.</p>
        ) : !reportes || reportes.length === 0 ? (
          <p className="rounded-2xl bg-muted px-4 py-[30px] text-center text-[13.5px] text-muted-foreground">Aún no hay reportes para este edificio.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {ultimo && datosUltimo && (
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                <EdificioKpi label="Último reporte" value={fechaCorta(ultimo.created_at)} />
                <EdificioKpi label="Efectividad" value={datosUltimo.efectividad || "—"} valueClass={tonoEfectividad(datosUltimo.efectividad).text} />
                <EdificioKpi label="Condición" value={datosUltimo.condicion_general || "—"} />
                <EdificioKpi label="Mantenimiento" value={datosUltimo.requiere_mantenimiento ? "Requiere" : "No requiere"} valueClass={datosUltimo.requiere_mantenimiento ? "text-warning" : "text-success"} />
              </div>
            )}
            <ul className="flex flex-col">
              {reportes.map((reporte, index) => {
                const numero = reportes.length - index;
                const datos = datosDeReporte(reporte);
                const fecha = fechaReporte(reporte.created_at);
                const status = emailStatusById[reporte.id];
                const fotos = Array.isArray(datos.imagenes) ? datos.imagenes.length : 0;
                const detalle = [`Reporte #${numero}`, datos.revisado_por ? `Revisado por ${datos.revisado_por}` : null, fotos > 0 ? `${fotos} ${fotos === 1 ? "foto" : "fotos"}` : null].filter(Boolean).join(" · ");
                return (
                  <li key={reporte.id} className={cn("flex flex-wrap items-center gap-x-3.5 gap-y-2 border-t border-rail px-0.5 py-3", status === "sending" && "animate-pop")}>
                    <div className="flex w-32 shrink-0 flex-col gap-0.5 rounded-[14px] bg-accent px-3 py-[9px] text-primary">
                      <span className="text-[17px] font-semibold leading-[21px] tracking-[-0.02em]">{fecha.mes}</span>
                      <span className="text-xs leading-[15px] opacity-85">{fecha.detalle}</span>
                    </div>
                    <div className="min-w-0 flex-1 basis-48">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusPill tone={tonoEfectividad(datos.efectividad).tone} className="h-[22px] text-xs">{datos.efectividad || "Sin evaluación"}</StatusPill>
                        {datos.condicion_general && <StatusPill className="h-[22px] text-xs">Condición {datos.condicion_general.toLowerCase()}</StatusPill>}
                        {datos.requiere_mantenimiento && <StatusPill tone="warning" className="h-[22px] text-xs">Requiere mantenimiento</StatusPill>}
                      </div>
                      <p className="mt-[5px] truncate text-[13px] text-muted-foreground">{detalle}</p>
                      <EstadoEmail status={status} />
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={() => descargarReportePdf(item, reporte, numero)} aria-label={`Descargar el PDF del reporte #${numero}`} className="shrink-0 gap-1.5 rounded-[11px]">
                      <Download strokeWidth={1.75} /> PDF
                    </Button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </SectionCard>

      <EdificioHorariosCard item={item} columna="actividad_solucion" title="Sala de bombas" />
      {/* Torre de enfriamiento: solo si el presupuesto la incluye */}
      {hasTorreEnfriamiento && <EdificioHorariosCard item={item} columna="torre_enfriamiento" title="Torre de enfriamiento" />}
    </div>
  );
};

export default EdificioReportesTab;
