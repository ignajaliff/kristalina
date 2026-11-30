import { Building2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import SectionCard from "@/components/layout/SectionCard";
import { TIPOS_EDIFICIO } from "@/features/prospectos/types";
import { cn } from "@/lib/utils";
import type { ClienteKey, EdificioInfoForm } from "../hooks/useEdificioInfoForm";

const labelClass = "text-[12.5px] font-medium leading-4 text-subtle";
const fieldClass = "h-[38px] rounded-[11px] px-3";

const CAMPOS: { key: ClienteKey; label: string; type?: string; wide?: boolean }[] = [
  { key: "communityname", label: "Comunidad", wide: true },
  { key: "adminname", label: "Administrador" },
  { key: "adminemail", label: "Email", type: "email" },
  { key: "managementcompany", label: "Empresa gestora" },
  { key: "buildingtype", label: "Tipo" },
  { key: "units", label: "Unidades", type: "number" },
  { key: "nombre_portero", label: "Portero" },
  { key: "buildingaddress", label: "Dirección", wide: true },
  { key: "comuna", label: "Comuna" },
  { key: "region", label: "Región" },
];

interface EdificioClienteCardProps {
  form: EdificioInfoForm;
  vendedor: string | null;
}

/** Datos del cliente, siempre editables: los cambios se guardan con la barra "Cambios sin guardar". */
const EdificioClienteCard = ({ form, vendedor }: EdificioClienteCardProps) => {
  const tipoActual = form.cliente.buildingtype;
  // Si el edificio tiene un tipo fuera de la lista, se conserva como opción.
  const tipos = tipoActual && !TIPOS_EDIFICIO.some((t) => t.value === tipoActual)
    ? [...TIPOS_EDIFICIO, { value: tipoActual, label: tipoActual }]
    : TIPOS_EDIFICIO;

  return (
    <SectionCard icon={Building2} title="Datos del cliente" description="Comunidad, administración y vendedor">
      <div className="grid grid-cols-1 gap-x-3 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {CAMPOS.map((campo) => {
          const id = `cliente-${campo.key}`;
          return (
            <div key={campo.key} className={cn("flex min-w-0 flex-col gap-[5px]", campo.wide && "sm:col-span-2")}>
              <Label htmlFor={id} className={labelClass}>{campo.label}</Label>
              {campo.key === "buildingtype" ? (
                <Select value={tipoActual || undefined} onValueChange={(v) => form.setClienteCampo("buildingtype", v)}>
                  <SelectTrigger id={id} className={fieldClass}>
                    <SelectValue placeholder="Selecciona el tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {tipos.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  id={id}
                  type={campo.type || "text"}
                  value={form.cliente[campo.key]}
                  onChange={(e) => form.setClienteCampo(campo.key, e.target.value)}
                  className={fieldClass}
                />
              )}
            </div>
          );
        })}
        <div className="flex min-w-0 flex-col gap-[5px] sm:col-span-2">
          <Label htmlFor="cliente-vendedor" className={labelClass}>Vendedor</Label>
          <Input id="cliente-vendedor" value={vendedor || "—"} disabled readOnly className={fieldClass} />
        </div>
      </div>
    </SectionCard>
  );
};

export default EdificioClienteCard;
