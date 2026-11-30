import { Briefcase, Building2, UserRound, Wrench } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import SectionCard from "@/components/layout/SectionCard";
import { cn } from "@/lib/utils";
import type { DatosContrato } from "@/utils/contractPdfGenerator";
import { DEVICE_INSTALLATION_OPTIONS, type CampoContrato, type ModoContrato } from "../contrato";
import { campoClass, etiquetaClass } from "./formStyles";

export interface ContratoSectionProps {
  legalData: DatosContrato;
  onChange: (field: CampoContrato, value: string) => void;
}

interface CampoProps extends ContratoSectionProps {
  field: CampoContrato;
  label: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
  /** Obligatorio sin completar: se marca en rojo. */
  falta?: boolean;
  className?: string;
}

const Campo = ({ legalData, onChange, field, label, placeholder, type = "text", required, falta, className }: CampoProps) => (
  <div className={cn("flex min-w-0 flex-col gap-[5px]", className)}>
    <Label htmlFor={`contrato-${field}`} className={cn(etiquetaClass, falta && "text-destructive")}>
      {label}
      {required && <span className="text-destructive"> *</span>}
    </Label>
    <Input
      id={`contrato-${field}`}
      className={campoClass}
      aria-invalid={falta || undefined}
      type={type}
      placeholder={placeholder}
      value={legalData[field] ?? ""}
      onChange={(e) => onChange(field, e.target.value)}
    />
  </div>
);

const grid = "grid grid-cols-2 content-start gap-x-3 gap-y-2.5";

/** Datos de la comunidad. En modo manual solo se piden los 4 obligatorios. */
export const ContratoComunidadCard = ({ legalData, onChange, modo, mostrarFaltantes }: ContratoSectionProps & { modo: ModoContrato; mostrarFaltantes?: boolean }) => {
  const p = { legalData, onChange };
  const manual = modo === "manual";
  const falta = (field: CampoContrato) => manual && !!mostrarFaltantes && !String(legalData[field] ?? "").trim();
  return (
    <SectionCard icon={Building2} title="Comunidad" description={manual ? "Datos que aparecen en el reporte" : "Datos de la comunidad en el contrato"} scroll cardClassName="h-full">
      <div className={grid}>
        <Campo {...p} field="communityname" label="Nombre de la comunidad" placeholder="Edificio Las Flores" required={manual} falta={falta("communityname")} className="col-span-2" />
        <Campo {...p} field="communityrut" label="RUT comunidad" placeholder="12.345.678-9" required={manual} falta={falta("communityrut")} />
        <Campo {...p} field="communityemail" label="Email comunidad" type="email" placeholder="comunidad@email.com" required={manual} falta={falta("communityemail")} />
        <Campo {...p} field="communityaddress" label="Dirección comunidad" placeholder="Av. Providencia 1234" required={manual} falta={falta("communityaddress")} className="col-span-2" />
        {!manual && (
          <>
            <Campo {...p} field="communityregion" label="Región" placeholder="Metropolitana" />
            <Campo {...p} field="communityformationdate" label="Fecha constitución" type="date" />
            <Campo {...p} field="communitynotary" label="Notario público comunidad" placeholder="Notario Público de Santiago" className="col-span-2" />
          </>
        )}
      </div>
    </SectionCard>
  );
};

/** Datos personales del representante legal (solo contrato automático). */
export const ContratoRepresentanteCard = ({ legalData, onChange, mostrarFaltantes }: ContratoSectionProps & { mostrarFaltantes?: boolean }) => {
  const p = { legalData, onChange };
  return (
    <SectionCard icon={UserRound} title="Representante legal" description="Firma el contrato por la comunidad">
      <div className={grid}>
        <Campo {...p} field="legalrepresentative" label="Representante legal" placeholder="Nombre completo" required falta={!!mostrarFaltantes && !legalData.legalrepresentative.trim()} className="col-span-2" />
        <Campo {...p} field="legalrepresentativerut" label="RUT representante" placeholder="12.345.678-9" />
        <Campo {...p} field="legalrepresentativephone" label="Teléfono representante" placeholder="+56 9 1234 5678" />
        <Campo {...p} field="legalrepresentativenationality" label="Nacionalidad" placeholder="Chilena" />
        <Campo {...p} field="legalrepresentativemaritalstatus" label="Estado civil" placeholder="Soltero/a" />
        <Campo {...p} field="legalrepresentativeprofession" label="Profesión" placeholder="Ingeniero" className="col-span-2" />
      </div>
    </SectionCard>
  );
};

/** Sociedad del representante y texto de personerías (solo contrato automático). */
export const ContratoSociedadCard = ({ legalData, onChange }: ContratoSectionProps) => {
  const p = { legalData, onChange };
  return (
    <SectionCard icon={Briefcase} title="Sociedad administradora" description="Si el representante actúa por una sociedad" cardClassName="h-full">
      <div className={grid}>
        <Campo {...p} field="legalrepresentativesociety" label="Sociedad del representante legal" placeholder="Nombre de la sociedad" className="col-span-2" />
        <Campo {...p} field="societyrut" label="RUT sociedad" placeholder="12.345.678-9" />
        <Campo {...p} field="societyformationdate" label="Fecha de constitución" type="date" />
        <Campo {...p} field="societyaddress" label="Dirección de la sociedad" placeholder="Av. Providencia 1234, Santiago" className="col-span-2" />
        <Campo {...p} field="societynotary" label="Notario público sociedad" placeholder="Notario Público de Santiago" className="col-span-2" />
        <div className="col-span-2 flex flex-col gap-[5px]">
          <Label htmlFor="contrato-contextoempresa" className={etiquetaClass}>Contexto empresa</Label>
          <Textarea
            id="contrato-contextoempresa"
            placeholder="Texto del contexto empresa para el contrato..."
            value={legalData.contextoempresa}
            onChange={(e) => onChange("contextoempresa", e.target.value)}
            className="min-h-[104px] rounded-[11px] text-xs"
          />
          <p className="text-[12.5px] text-muted-foreground">Se autocompleta con el código de verificación. Puedes editarlo libremente.</p>
        </div>
      </div>
    </SectionCard>
  );
};

/** Lugar de instalación de los dispositivos (solo contrato automático). */
export const ContratoInstalacionCard = ({ legalData, onChange }: ContratoSectionProps) => (
  <SectionCard icon={Wrench} title="Instalación" description="Lugar que figura en el contrato" cardClassName="flex-1">
    <div className="flex flex-col gap-[5px]">
      <Label htmlFor="contrato-deviceinstallation" className={etiquetaClass}>Lugar de instalación</Label>
      <Select value={legalData.deviceinstallation} onValueChange={(v) => onChange("deviceinstallation", v)}>
        <SelectTrigger id="contrato-deviceinstallation" className="h-auto min-h-[38px] whitespace-normal rounded-[11px] py-2 text-left [&>span]:line-clamp-none">
          <SelectValue placeholder="Seleccionar lugar..." />
        </SelectTrigger>
        <SelectContent>
          {DEVICE_INSTALLATION_OPTIONS.map((opt) => (
            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  </SectionCard>
);
