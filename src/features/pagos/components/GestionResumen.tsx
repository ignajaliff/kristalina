import { Card } from "@/components/ui/card";

export interface ResumenItem {
  label: string;
  value: string;
  hint?: string;
}

/** Franja azul con los datos del edificio/pago sobre el que se está trabajando (solo lectura). */
const GestionResumen = ({ items }: { items: ResumenItem[] }) => (
  <Card className="overflow-hidden rounded-xl border-primary bg-primary text-primary-foreground">
    <dl className="grid grid-cols-1 gap-px bg-primary-foreground/15 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
      {items.map((item) => (
        <div key={item.label} className="min-w-0 bg-primary px-5 py-2.5">
          <dt className="text-xs text-primary-foreground/70">{item.label}</dt>
          <dd className="mt-0.5 truncate text-sm font-semibold" title={item.value}>{item.value}</dd>
          {item.hint && <dd className="truncate text-xs text-primary-foreground/80" title={item.hint}>{item.hint}</dd>}
        </div>
      ))}
    </dl>
  </Card>
);

export default GestionResumen;
