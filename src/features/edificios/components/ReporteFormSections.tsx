import { Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { fieldLabelClass } from "@/components/layout/styles";
import { cn } from "@/lib/utils";
import { parseContactos } from "../reportes/reporteEmail";
import type { Edificio } from "../hooks/useEdificio";
import type { ReporteFormValues } from "../reportes/crearReporte";

interface SectionProps {
  form: ReporteFormValues;
  set: <K extends keyof ReporteFormValues>(field: K, value: ReporteFormValues[K]) => void;
}

const Requerido = () => <span className="text-destructive"> *</span>;

/** Efectividad de la solución y condición general del equipo. */
export const ReporteEvaluacionFields = ({ form, set }: SectionProps) => (
  <div className="space-y-4">
    <div className="space-y-1.5">
      <Label htmlFor="rep-efectividad" className={fieldLabelClass}>Evaluación de efectividad de la solución<Requerido /></Label>
      <Select value={form.efectividad} onValueChange={(v) => set("efectividad", v)}>
        <SelectTrigger id="rep-efectividad" className="h-9"><SelectValue placeholder="Selecciona una opción" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="Efectiva">Efectiva</SelectItem>
          <SelectItem value="En observación">En observación</SelectItem>
          <SelectItem value="Requiere Ajustes">Requiere Ajustes</SelectItem>
        </SelectContent>
      </Select>
      <Textarea
        placeholder="Comentario sobre la efectividad..."
        value={form.efectividadComentario}
        onChange={(e) => set("efectividadComentario", e.target.value)}
        className="min-h-[60px]"
        aria-label="Comentario sobre la efectividad"
      />
    </div>
    <div className="space-y-1.5">
      <Label htmlFor="rep-condicion" className={fieldLabelClass}>Condición general<Requerido /></Label>
      <Select value={form.condicionGeneral} onValueChange={(v) => set("condicionGeneral", v)}>
        <SelectTrigger id="rep-condicion" className="h-9"><SelectValue placeholder="Selecciona una opción" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="Óptima">Óptima</SelectItem>
          <SelectItem value="Buena">Buena</SelectItem>
          <SelectItem value="Regular">Regular</SelectItem>
          <SelectItem value="Deficiente">Deficiente</SelectItem>
        </SelectContent>
      </Select>
    </div>
    <div className="space-y-1.5">
      <Label htmlFor="rep-funcionamiento" className={fieldLabelClass}>Funcionamiento</Label>
      <Textarea id="rep-funcionamiento" placeholder="Describe el funcionamiento..." value={form.funcionamiento} onChange={(e) => set("funcionamiento", e.target.value)} className="min-h-[60px]" />
    </div>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor="rep-fecha-revision" className={fieldLabelClass}>Fecha de revisión</Label>
        <Input id="rep-fecha-revision" type="date" className="h-9" value={form.fechaRevision} onChange={(e) => set("fechaRevision", e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="rep-revisado-por" className={fieldLabelClass}>Revisado por</Label>
        <Input id="rep-revisado-por" className="h-9" placeholder="Nombre del revisor" value={form.revisadoPor} onChange={(e) => set("revisadoPor", e.target.value)} />
      </div>
    </div>
  </div>
);

export const ReporteMantenimientoFields = ({ form, set }: SectionProps) => (
  <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/50 px-4 py-3">
      <p className="text-sm font-medium text-foreground">¿Requiere mantenimiento la solución?</p>
      <div className="flex items-center gap-4">
        <label className="flex cursor-pointer items-center gap-1.5">
          <input type="radio" name="mantenimiento" checked={form.requiereMantenimiento} onChange={() => set("requiereMantenimiento", true)} className="accent-primary" />
          <span className="text-sm">Sí</span>
        </label>
        <label className="flex cursor-pointer items-center gap-1.5">
          <input type="radio" name="mantenimiento" checked={!form.requiereMantenimiento} onChange={() => set("requiereMantenimiento", false)} className="accent-primary" />
          <span className="text-sm">No</span>
        </label>
      </div>
    </div>
    <div className="space-y-1.5">
      <Label htmlFor="rep-detalle-mant" className={fieldLabelClass}>Detalle de mantenimiento</Label>
      <Textarea id="rep-detalle-mant" placeholder="Detalle del mantenimiento requerido..." value={form.detalleMantenimiento} onChange={(e) => set("detalleMantenimiento", e.target.value)} className="min-h-[60px]" />
    </div>
    <div className="space-y-1.5">
      <Label htmlFor="rep-fecha-mant" className={fieldLabelClass}>Fecha próxima de mantenimiento</Label>
      <Input id="rep-fecha-mant" type="date" className="h-9" value={form.fechaProximaMantenimiento} onChange={(e) => set("fechaProximaMantenimiento", e.target.value)} />
    </div>
  </div>
);

export const ReporteCierreFields = ({ form, set }: SectionProps) => (
  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
    <div className="space-y-1.5">
      <Label htmlFor="rep-observaciones" className={fieldLabelClass}>Observaciones generales</Label>
      <Textarea id="rep-observaciones" placeholder="Observaciones generales del reporte..." value={form.observacionesGenerales} onChange={(e) => set("observacionesGenerales", e.target.value)} className="min-h-[80px]" />
    </div>
    <div className="space-y-1.5">
      <Label htmlFor="rep-conclusion" className={fieldLabelClass}>Conclusión</Label>
      <Textarea id="rep-conclusion" placeholder="Conclusión del reporte..." value={form.conclusion} onChange={(e) => set("conclusion", e.target.value)} className="min-h-[80px]" />
    </div>
  </div>
);

/** Enviar por email (Sí/No): se envía a los contactos agendados del edificio. */
export const ReporteEnvioEmail = ({ item, enviarEmail, onChange }: { item: Pick<Edificio, "contacto_automatizaciones" | "adminemail">; enviarEmail: boolean; onChange: (v: boolean) => void }) => {
  const contactos = parseContactos(item.contacto_automatizaciones);
  const admin = (item.adminemail || "").trim();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="rep-enviar-email" className="text-sm font-medium text-foreground">Enviar reporte por email</Label>
        <div className="flex shrink-0 items-center gap-2">
          <span className={cn("text-xs font-medium", !enviarEmail ? "text-foreground" : "text-muted-foreground")}>No</span>
          <Switch id="rep-enviar-email" checked={enviarEmail} onCheckedChange={onChange} />
          <span className={cn("text-xs font-medium", enviarEmail ? "text-primary" : "text-muted-foreground")}>Sí</span>
        </div>
      </div>
      {contactos.length > 0 ? (
        <div className="space-y-1.5">
          <p className="text-xs text-muted-foreground">
            Se enviará a los contactos agendados en <span className="font-medium text-foreground">Contacto Automatizaciones</span>:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {contactos.map((c, i) => (
              <span key={`${c.email}-${i}`} className="inline-flex max-w-full items-center gap-1.5 rounded-md border bg-muted/50 px-2 py-1 text-xs">
                <Mail className="h-3 w-3 shrink-0 text-muted-foreground" />
                <span className="font-medium text-foreground">{c.nombre || "—"}</span>
                <span className="truncate text-muted-foreground">{c.email}</span>
              </span>
            ))}
          </div>
        </div>
      ) : admin ? (
        <p className="text-xs text-muted-foreground">
          No hay contactos agendados en <span className="font-medium text-foreground">Contacto Automatizaciones</span>. Se enviará al email del administrador (<span className="font-medium text-foreground">{admin}</span>).
        </p>
      ) : (
        <p className="text-xs text-destructive">
          No hay contactos agendados ni email del administrador. Agregá contactos en "Contacto Automatizaciones" para poder enviar.
        </p>
      )}
    </div>
  );
};
