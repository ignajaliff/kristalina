import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { parseContactos } from "../reportes/reporteEmail";
import type { Edificio } from "../hooks/useEdificio";
import type { ReporteFormValues } from "../reportes/crearReporte";
import Segmented from "./PagoSegmented";

interface SectionProps {
  form: ReporteFormValues;
  set: <K extends keyof ReporteFormValues>(field: K, value: ReporteFormValues[K]) => void;
}

interface CampoProps {
  id: string;
  label: string;
  required?: boolean;
  /** Falta un dato obligatorio (después de intentar avanzar). */
  invalid?: boolean;
  className?: string;
  children: ReactNode;
}

const Campo = ({ id, label, required, invalid, className, children }: CampoProps) => (
  <div className={cn("flex min-w-0 flex-col gap-[5px]", className)}>
    <label htmlFor={id} className={cn("text-[12.5px] font-medium", invalid ? "text-destructive" : "text-subtle")}>
      {label}
      {required && <span className="text-destructive"> *</span>}
    </label>
    {children}
    {invalid && <p className="text-xs text-destructive">Elige una opción para continuar.</p>}
  </div>
);

/** Efectividad de la solución y condición general del equipo. En celular el comentario va justo debajo de la efectividad. */
export const ReporteEvaluacionFields = ({ form, set, showErrors }: SectionProps & { showErrors?: boolean }) => {
  const faltaEfectividad = !!showErrors && !form.efectividad;
  const faltaCondicion = !!showErrors && !form.condicionGeneral;
  return (
    <div className="grid grid-cols-1 gap-x-3 gap-y-3.5 sm:grid-cols-2">
      <Campo id="rep-efectividad" className="sm:order-1" label="Evaluación de efectividad de la solución" required invalid={faltaEfectividad}>
        <Select value={form.efectividad} onValueChange={(v) => set("efectividad", v)}>
          <SelectTrigger id="rep-efectividad" aria-invalid={faltaEfectividad} className={cn(faltaEfectividad && "border-destructive bg-destructive-soft")}>
            <SelectValue placeholder="Selecciona una opción" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Efectiva">Efectiva</SelectItem>
            <SelectItem value="En observación">En observación</SelectItem>
            <SelectItem value="Requiere Ajustes">Requiere ajustes</SelectItem>
          </SelectContent>
        </Select>
      </Campo>
      <Campo id="rep-efectividad-comentario" className="sm:order-3" label="Comentario sobre la efectividad">
        <Textarea
          id="rep-efectividad-comentario"
          placeholder="Comentario sobre la efectividad..."
          value={form.efectividadComentario}
          onChange={(e) => set("efectividadComentario", e.target.value)}
          className="min-h-[76px] resize-none"
        />
      </Campo>
      <Campo id="rep-condicion" className="sm:order-2" label="Condición general" required invalid={faltaCondicion}>
        <Select value={form.condicionGeneral} onValueChange={(v) => set("condicionGeneral", v)}>
          <SelectTrigger id="rep-condicion" aria-invalid={faltaCondicion} className={cn(faltaCondicion && "border-destructive bg-destructive-soft")}>
            <SelectValue placeholder="Selecciona una opción" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Óptima">Óptima</SelectItem>
            <SelectItem value="Buena">Buena</SelectItem>
            <SelectItem value="Regular">Regular</SelectItem>
            <SelectItem value="Deficiente">Deficiente</SelectItem>
          </SelectContent>
        </Select>
      </Campo>
      <Campo id="rep-funcionamiento" className="sm:order-4" label="Funcionamiento">
        <Textarea
          id="rep-funcionamiento"
          placeholder="Describe el funcionamiento..."
          value={form.funcionamiento}
          onChange={(e) => set("funcionamiento", e.target.value)}
          className="min-h-[76px] resize-none"
        />
      </Campo>
      <Campo id="rep-fecha-revision" className="sm:order-5" label="Fecha de revisión">
        <Input id="rep-fecha-revision" type="date" value={form.fechaRevision} onChange={(e) => set("fechaRevision", e.target.value)} />
      </Campo>
      <Campo id="rep-revisado-por" className="sm:order-6" label="Revisado por">
        <Input id="rep-revisado-por" placeholder="Nombre del revisor" value={form.revisadoPor} onChange={(e) => set("revisadoPor", e.target.value)} />
      </Campo>
    </div>
  );
};

export const ReporteMantenimientoFields = ({ form, set }: SectionProps) => (
  <div className="grid grid-cols-1 gap-x-3 gap-y-3.5 sm:grid-cols-2">
    <div className="flex min-w-0 flex-col gap-[5px] sm:col-span-2">
      <span className="text-[12.5px] font-medium text-subtle">¿Requiere mantenimiento la solución?</span>
      <Segmented<boolean>
        label="¿Requiere mantenimiento la solución?"
        value={form.requiereMantenimiento}
        onChange={(v) => set("requiereMantenimiento", v)}
        options={[
          { value: true, label: "Sí" },
          { value: false, label: "No" },
        ]}
        className="sm:max-w-[280px]"
      />
    </div>
    <Campo id="rep-detalle-mant" label="Detalle de mantenimiento" className="sm:col-span-2">
      <Textarea
        id="rep-detalle-mant"
        placeholder="Detalle del mantenimiento requerido..."
        value={form.detalleMantenimiento}
        onChange={(e) => set("detalleMantenimiento", e.target.value)}
        className="min-h-[96px] resize-none"
      />
    </Campo>
    <Campo id="rep-fecha-mant" label="Fecha próxima de mantenimiento">
      <Input id="rep-fecha-mant" type="date" value={form.fechaProximaMantenimiento} onChange={(e) => set("fechaProximaMantenimiento", e.target.value)} />
    </Campo>
  </div>
);

export const ReporteCierreFields = ({ form, set }: SectionProps) => (
  <div className="grid grid-cols-1 gap-x-3 gap-y-3.5 lg:grid-cols-2">
    <Campo id="rep-observaciones" label="Observaciones generales">
      <Textarea
        id="rep-observaciones"
        placeholder="Observaciones generales del reporte..."
        value={form.observacionesGenerales}
        onChange={(e) => set("observacionesGenerales", e.target.value)}
        className="min-h-[150px] resize-none"
      />
    </Campo>
    <Campo id="rep-conclusion" label="Conclusión">
      <Textarea
        id="rep-conclusion"
        placeholder="Conclusión del reporte..."
        value={form.conclusion}
        onChange={(e) => set("conclusion", e.target.value)}
        className="min-h-[150px] resize-none"
      />
    </Campo>
  </div>
);

/** Enviar por email (Sí/No): se envía a los contactos de Reportes del edificio. */
export const ReporteEnvioEmail = ({ item, enviarEmail, onChange }: { item: Pick<Edificio, "contacto_automatizaciones" | "adminemail">; enviarEmail: boolean; onChange: (v: boolean) => void }) => {
  const contactos = parseContactos(item.contacto_automatizaciones);
  const admin = (item.adminemail || "").trim();
  const destinatarios = contactos.length > 0 ? contactos.map((c) => ({ nombre: c.nombre || "—", email: c.email })) : admin ? [{ nombre: "Administrador", email: admin }] : [];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor="rep-enviar-email" className="text-sm font-medium text-foreground">Enviar reporte por email</label>
        <Switch id="rep-enviar-email" checked={enviarEmail} onCheckedChange={onChange} />
      </div>
      {destinatarios.length > 0 ? (
        <>
          <p className="text-[12.5px] leading-[18px] text-muted-foreground">
            {contactos.length > 0 ? "Se enviará a los contactos de Reportes:" : "No hay contactos de Reportes. Se enviará al email del administrador:"}
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {destinatarios.map((d, i) => (
              <li key={`${d.email}-${i}`} className="inline-flex h-7 max-w-full items-center gap-1.5 rounded-full bg-muted px-2.5 text-[12.5px] shadow-[inset_0_0_0_1px_hsl(var(--line))]">
                <span className="shrink-0 font-medium text-foreground">{d.nombre}</span>
                <span className="truncate text-muted-foreground">{d.email}</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="text-[12.5px] leading-[18px] text-destructive">
          No hay contactos de Reportes ni email del administrador. Agrega contactos en la pestaña Información del edificio para poder enviar.
        </p>
      )}
    </div>
  );
};
