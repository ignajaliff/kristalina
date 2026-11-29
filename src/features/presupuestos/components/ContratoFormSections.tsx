import { Briefcase, Building2, UserRound, Wrench } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import SectionCard from "@/components/layout/SectionCard";
import { fieldLabelClass } from "@/components/layout/styles";
import { cn } from "@/lib/utils";
import type { DatosContrato } from "@/utils/contractPdfGenerator";
import { DEVICE_INSTALLATION_OPTIONS, type CampoContrato, type ModoContrato } from "../contrato";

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
  className?: string;
}

const Campo = ({ legalData, onChange, field, label, placeholder, type = "text", required, className }: CampoProps) => (
  <div className={cn("space-y-1.5", className)}>
    <Label htmlFor={`contrato-${field}`} className={fieldLabelClass}>
      {label}
      {required && <span className="text-destructive"> *</span>}
    </Label>
    <Input
      id={`contrato-${field}`}
      className="h-9"
      type={type}
      placeholder={placeholder}
      value={legalData[field] ?? ""}
      onChange={(e) => onChange(field, e.target.value)}
    />
  </div>
);

const grid = "grid grid-cols-2 content-start gap-x-4 gap-y-4";

/** Datos de la comunidad. En modo manual solo se piden los 4 obligatorios. */
export const ContratoComunidadCard = ({ legalData, onChange, modo }: ContratoSectionProps & { modo: ModoContrato }) => {
  const p = { legalData, onChange };
  const manual = modo === "manual";
  return (
    <SectionCard icon={Building2} title="Datos de la comunidad" description="Aparecen en el contrato y en los reportes" cardClassName="h-full">
      <div className={grid}>
        <Campo {...p} field="communityname" label="Nombre de la comunidad" placeholder="Edificio Las Flores" required={manual} className="col-span-2" />
        <Campo {...p} field="communityrut" label="RUT comunidad" placeholder="12.345.678-9" required={manual} />
        <Campo {...p} field="communityemail" label="Email comunidad" type="email" placeholder="comunidad@email.com" required={manual} />
        <Campo {...p} field="communityaddress" label="Dirección comunidad" placeholder="Av. Providencia 1234" required={manual} className="col-span-2" />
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
export const ContratoRepresentanteCard = ({ legalData, onChange }: ContratoSectionProps) => {
  const p = { legalData, onChange };
  return (
    <SectionCard icon={UserRound} title="Representante legal" description="Persona que firma por la comunidad">
      <div className={grid}>
        <Campo {...p} field="legalrepresentative" label="Representante legal" placeholder="Nombre completo" required className="col-span-2" />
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
    <SectionCard icon={Briefcase} title="Sociedad del representante" description="Sociedad y personerías" cardClassName="h-full">
      <div className={grid}>
        <Campo {...p} field="legalrepresentativesociety" label="Sociedad del representante legal" placeholder="Nombre de la sociedad" className="col-span-2" />
        <Campo {...p} field="societyrut" label="RUT sociedad" placeholder="12.345.678-9" />
        <Campo {...p} field="societyformationdate" label="Fecha de constitución" type="date" />
        <Campo {...p} field="societyaddress" label="Dirección de la sociedad" placeholder="Av. Providencia 1234, Santiago" className="col-span-2" />
        <Campo {...p} field="societynotary" label="Notario público sociedad" placeholder="Notario Público de Santiago" className="col-span-2" />
        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="contrato-contextoempresa" className={fieldLabelClass}>Contexto empresa</Label>
          <Textarea
            id="contrato-contextoempresa"
            placeholder="Texto del contexto empresa para el contrato..."
            value={legalData.contextoempresa}
            onChange={(e) => onChange("contextoempresa", e.target.value)}
            className="min-h-[104px] text-xs"
          />
          <p className="text-xs text-muted-foreground">Se autocompleta con el código de verificación. Puedes editarlo libremente.</p>
        </div>
      </div>
    </SectionCard>
  );
};

/** Lugar de instalación de los dispositivos (solo contrato automático). */
export const ContratoInstalacionCard = ({ legalData, onChange }: ContratoSectionProps) => (
  <SectionCard icon={Wrench} title="Instalación de dispositivos" description="Detalle que figura en el contrato" cardClassName="flex-1">
    <div className="space-y-1.5">
      <Label htmlFor="contrato-deviceinstallation" className={fieldLabelClass}>Lugar de instalación</Label>
      <Select value={legalData.deviceinstallation} onValueChange={(v) => onChange("deviceinstallation", v)}>
        <SelectTrigger id="contrato-deviceinstallation" className="h-auto min-h-9 whitespace-normal py-2 text-left [&>span]:line-clamp-none">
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
