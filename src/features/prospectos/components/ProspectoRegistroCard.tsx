import { ClipboardList } from "lucide-react";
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
    <section className="shrink-0 rounded-card bg-card px-5 pb-2 pt-[18px] shadow-card">
      <div className="mb-1.5 flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rail text-subtle">
          <ClipboardList className="h-[17px] w-[17px]" strokeWidth={1.75} />
        </span>
        <div>
          <h2 className="text-base font-medium leading-5 text-foreground">Registro</h2>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">Origen del prospecto</p>
        </div>
      </div>
      <dl>
        {items.map((item) => (
          <div key={item.label} className="flex justify-between gap-3 border-t border-line py-2.5">
            <dt className="pt-px text-[12.5px] font-medium text-muted-foreground">{item.label}</dt>
            <dd className="text-right text-sm font-medium text-foreground">
              {item.value}
              {item.hint && <span className="block text-[12.5px] font-normal text-muted-foreground">{item.hint}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default ProspectoRegistroCard;
