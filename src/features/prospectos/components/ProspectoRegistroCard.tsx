import { ClipboardList } from "lucide-react";
import SectionCard from "@/components/layout/SectionCard";
import { fieldLabelClass } from "@/components/layout/styles";
import { contactosAdicionales, haceTexto, type Prospecto } from "../types";

/** Quién hizo el contacto y cuándo ingresó el prospecto (solo lectura). */
const ProspectoRegistroCard = ({ prospecto }: { prospecto: Prospecto }) => {
  const items = [
    { label: "Contacto realizado por", value: prospecto.vendedor || "Sin asignar" },
    {
      label: "Fecha de ingreso",
      value: new Date(prospecto.created_at).toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" }),
      hint: haceTexto(prospecto.created_at),
    },
    { label: "Contactos adicionales", value: String(contactosAdicionales(prospecto.additional_at).length) },
  ];

  return (
    <SectionCard icon={ClipboardList} title="Registro" description="Origen del prospecto" contentClassName="p-0">
      <dl className="divide-y">
        {items.map((item) => (
          <div key={item.label} className="flex items-start justify-between gap-4 px-5 py-2">
            <dt className={`${fieldLabelClass} pt-0.5`}>{item.label}</dt>
            <dd className="text-right text-sm font-medium text-foreground">
              {item.value}
              {item.hint && <span className="block text-xs font-normal text-muted-foreground">{item.hint}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  );
};

export default ProspectoRegistroCard;
