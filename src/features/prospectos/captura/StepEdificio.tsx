import type { Control } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import CapturaField, { capturaInputClass } from "./CapturaField";
import type { CapturaValues } from "./schema";

interface StepEdificioProps {
  control: Control<CapturaValues>;
  /** Nombre en singular del tipo elegido (ej. "Condominio"). */
  tipo: string;
  /** Solo los condominios piden cantidad de unidades. */
  showUnits: boolean;
}

/** Paso 3: ubicación y contacto en el edificio. */
const StepEdificio = ({ control, tipo, showUnits }: StepEdificioProps) => (
  <div className="grid grid-cols-1 gap-x-5 gap-y-[18px] md:grid-cols-2">
    <CapturaField control={control} name="communityName" label="Nombre de la comunidad o edificio" className="md:col-span-2">
      {(field) => <Input placeholder={`Ej: ${tipo} Los Alpes`} className={capturaInputClass} {...field} />}
    </CapturaField>
    <CapturaField control={control} name="buildingAddress" label={`Dirección del ${tipo}`}>
      {(field) => <Input placeholder="Calle y número" className={capturaInputClass} {...field} />}
    </CapturaField>
    <CapturaField control={control} name="comuna" label="Comuna">
      {(field) => <Input placeholder="Comuna" className={capturaInputClass} {...field} />}
    </CapturaField>
    <CapturaField control={control} name="region" label="Región">
      {(field) => <Input placeholder="Región" className={capturaInputClass} {...field} />}
    </CapturaField>
    {showUnits && (
      <CapturaField control={control} name="units" label="Cantidad de unidades">
        {(field) => (
          <Input
            type="number"
            inputMode="numeric"
            placeholder="0"
            className={capturaInputClass}
            {...field}
            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
            value={field.value || ''}
          />
        )}
      </CapturaField>
    )}
    <CapturaField control={control} name="nombrePortero" label="Contacto">
      {(field) => <Input placeholder="Nombre del contacto" className={capturaInputClass} {...field} />}
    </CapturaField>
    <CapturaField control={control} name="notas" label="Notas adicionales" className="md:col-span-2">
      {(field) => <Textarea placeholder="Observaciones o notas adicionales..." className="min-h-[104px] resize-none px-3.5 py-3 text-[15px] leading-[22px]" {...field} />}
    </CapturaField>
  </div>
);

export default StepEdificio;
