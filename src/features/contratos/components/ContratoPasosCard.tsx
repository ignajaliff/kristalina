import type { ReactNode } from "react";
import { ArrowRight, Check, FileText, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import SectionCard from "@/components/layout/SectionCard";
import type { Tables } from "@/integrations/supabase/types";
import { cn } from "@/lib/utils";
import { formatFecha } from "@/features/presupuestos/registro";
import {
  CONTRATO_FIRMADO,
  OPCIONES_ESTADO_CONTRATO,
  OPCIONES_ESTADO_EQUIPOS,
  estadoEquiposLabel,
  type FlagsContrato,
} from "../estados";
import { INSTALACION_COMPLETADA, type EstadosContratoForm } from "../hooks/useModificarContrato";

interface ContratoPasosCardProps {
  contrato: Tables<"contratos"> | null;
  /** Estados en edición (pueden tener cambios sin guardar). */
  form: EstadosContratoForm | null;
  flags: FlagsContrato | null;
  onChange: (cambios: Partial<EstadosContratoForm>) => void;
  onConfigurarPagos: () => void;
  /** El vendedor ve los pasos pero no los edita. */
  readOnly: boolean;
  disabled?: boolean;
  /** Texto cuando todavía no hay contrato. */
  sinContrato: string;
  className?: string;
}

const Bloque = ({ numero, done, now, titulo, descripcion, children }: { numero: number; done: boolean; now: boolean; titulo: string; descripcion: string; children?: ReactNode }) => (
  <li className="flex gap-3.5 border-t border-line py-4">
    <span
      className={cn(
        "flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full text-[13px] font-semibold transition-all duration-300",
        done && "bg-primary text-primary-foreground",
        !done && now && "bg-card text-primary shadow-[inset_0_0_0_2px_hsl(var(--primary))]",
        !done && !now && "bg-secondary text-faint"
      )}
    >
      {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : numero}
    </span>
    <div className="min-w-0 flex-1">
      <p className={cn("mt-1 text-[15px] font-medium leading-5", done || now ? "text-foreground" : "text-faint")}>{titulo}</p>
      <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">{descripcion}</p>
      {children}
    </div>
  </li>
);

const Bloqueado = ({ children }: { children: ReactNode }) => (
  <p className="mt-2.5 flex items-center gap-2 rounded-xl bg-muted px-3 py-2.5 text-[13px] leading-[18px] text-muted-foreground">
    <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
    {children}
  </p>
);

const campo = "h-10 rounded-[11px]";

/** Etiqueta + control. La fecha obligatoria sin completar se marca en ámbar. */
const Campo = ({ label, falta, children }: { label: string; falta?: boolean; children: ReactNode }) => (
  <label className="flex min-w-0 animate-fade-in flex-col gap-[5px]">
    <span className={cn("text-[12.5px] font-medium", falta ? "text-warning" : "text-subtle")}>{label}</span>
    {children}
  </label>
);

/** Tarjeta Contrato del detalle: firma, instalación y configuración de pagos, en ese orden. */
const ContratoPasosCard = ({ contrato, form, flags, onChange, onConfigurarPagos, readOnly, disabled, sinContrato, className }: ContratoPasosCardProps) => (
  <SectionCard icon={FileText} title="Contrato" description="Firma, instalación y pagos, en ese orden" scroll cardClassName={className} contentClassName="pb-0">
    {!contrato || !form || !flags ? (
      <ol>
        <Bloque numero={1} done={false} now titulo="Contrato" descripcion="Se crea al aceptar el presupuesto">
          <Bloqueado>{sinContrato}</Bloqueado>
        </Bloque>
      </ol>
    ) : (
      <ol>
        <Bloque
          numero={1}
          done={flags.firmaOk}
          now={!flags.firmaOk}
          titulo="Firma del contrato"
          descripcion={flags.firmaOk ? `Firmado el ${formatFecha(form.fecha_contrato_firmado)}` : readOnly ? form.estado_contrato : "Marca el contrato como firmado y su fecha"}
        >
          {!readOnly && (
            <div className="mt-3 grid gap-x-3 gap-y-2.5 sm:grid-cols-2">
              <Campo label="Estado del contrato">
                <Select value={form.estado_contrato} onValueChange={(v) => onChange({ estado_contrato: v })} disabled={disabled}>
                  <SelectTrigger className={campo} aria-label="Estado del contrato"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {OPCIONES_ESTADO_CONTRATO.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Campo>
              {form.estado_contrato === CONTRATO_FIRMADO && (
                <Campo label="Fecha de firma *" falta={!form.fecha_contrato_firmado}>
                  <Input
                    type="date"
                    className={cn(campo, !form.fecha_contrato_firmado && "border-state-pending")}
                    disabled={disabled}
                    value={form.fecha_contrato_firmado}
                    onChange={(e) => onChange({ fecha_contrato_firmado: e.target.value })}
                  />
                </Campo>
              )}
            </div>
          )}
        </Bloque>

        <Bloque
          numero={2}
          done={flags.instOk}
          now={flags.firmaOk && !flags.instOk}
          titulo="Instalación de equipos"
          descripcion={flags.instOk ? `Completada el ${formatFecha(form.fecha_instalacion_equipos)}` : readOnly ? estadoEquiposLabel(form.estado_equipos) : "Se instalan después de la firma"}
        >
          {!readOnly &&
            (flags.firmaOk ? (
              <div className="mt-3 grid gap-x-3 gap-y-2.5 sm:grid-cols-2">
                <Campo label="Estado de los equipos">
                  <Select value={form.estado_equipos} onValueChange={(v) => onChange({ estado_equipos: v })} disabled={disabled}>
                    <SelectTrigger className={campo} aria-label="Estado de los equipos"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {OPCIONES_ESTADO_EQUIPOS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Campo>
                {form.estado_equipos === INSTALACION_COMPLETADA && (
                  <Campo label="Fecha de instalación *" falta={!form.fecha_instalacion_equipos}>
                    <Input
                      type="date"
                      className={cn(campo, !form.fecha_instalacion_equipos && "border-state-pending")}
                      disabled={disabled}
                      value={form.fecha_instalacion_equipos}
                      onChange={(e) => onChange({ fecha_instalacion_equipos: e.target.value })}
                    />
                  </Campo>
                )}
              </div>
            ) : (
              <Bloqueado>Se habilita cuando el contrato esté firmado y tenga fecha.</Bloqueado>
            ))}
        </Bloque>

        <Bloque numero={3} done={false} now={flags.instOk} titulo="Configuración de pagos" descripcion="Calendario de facturación del edificio">
          {readOnly ? (
            <Bloqueado>La configura el administrador cuando la instalación está completada.</Bloqueado>
          ) : flags.instOk ? (
            <div className="mt-3 flex animate-pop flex-wrap items-center gap-3 rounded-2xl bg-accent py-3 pl-4 pr-3">
              <p className="flex-[1_1_200px] text-[13.5px] leading-[19px] text-foreground">
                Contrato firmado y equipos instalados. Falta definir cómo se cobra; al confirmar, el cliente pasa a Gestión de edificios.
              </p>
              <Button type="button" onClick={onConfigurarPagos} disabled={disabled} className="h-11 rounded-[13px] px-[18px] text-[14.5px] shadow-glow-sm">
                Siguiente: configurar pagos
                <ArrowRight strokeWidth={2} />
              </Button>
            </div>
          ) : (
            <Bloqueado>Se habilita cuando la instalación esté completada y tenga fecha.</Bloqueado>
          )}
        </Bloque>
      </ol>
    )}
  </SectionCard>
);

export default ContratoPasosCard;
