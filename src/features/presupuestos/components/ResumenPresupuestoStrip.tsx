import { Card } from "@/components/ui/card";
import type { Quote } from "@/utils/quoteStorage";

/** Franja azul con los datos clave del prospecto del presupuesto (solo lectura). */
const ResumenPresupuestoStrip = ({ quote }: { quote: Quote }) => {
  const info = [
    {
      label: "Comunidad",
      value: quote.communityname || "Sin nombre",
      hint: `${quote.buildingtype || "Sin tipo"}${quote.units ? ` · ${quote.units} unidades` : ""}`,
    },
    {
      label: "Ubicación",
      value: quote.buildingaddress || "Sin dirección",
      hint: [quote.comuna, quote.region].filter(Boolean).join(", ") || "—",
    },
    { label: "Administrador", value: quote.adminname || "Sin administrador", hint: quote.adminemail || "—" },
  ];

  return (
    <Card className="overflow-hidden rounded-xl border-primary bg-primary text-primary-foreground">
      <dl className="grid grid-cols-1 gap-px bg-primary-foreground/15 sm:grid-cols-3">
        {info.map((item) => (
          <div key={item.label} className="min-w-0 bg-primary px-5 py-2.5">
            <dt className="text-xs text-primary-foreground/70">{item.label}</dt>
            <dd className="mt-0.5 truncate text-sm font-semibold" title={item.value}>{item.value}</dd>
            <dd className="truncate text-xs text-primary-foreground/80" title={item.hint}>{item.hint}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
};

export default ResumenPresupuestoStrip;
