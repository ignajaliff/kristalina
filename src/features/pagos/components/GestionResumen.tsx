export interface ResumenItem {
  label: string;
  value: string;
  hint?: string;
}

/** Franja con el degradado del servicio y los datos del edificio/pago sobre el que se trabaja (solo lectura). */
const GestionResumen = ({ items }: { items: ResumenItem[] }) => (
  <div className="shrink-0 overflow-hidden rounded-[20px] bg-[radial-gradient(120%_140%_at_100%_0%,hsl(var(--brand-from)/0.75)_0%,transparent_55%),linear-gradient(135deg,hsl(var(--brand-to))_0%,hsl(var(--primary))_60%,hsl(var(--brand-from))_100%)] text-primary-foreground">
    <dl className="grid grid-cols-2 gap-px bg-primary-foreground/15 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
      {items.map((item) => (
        <div key={item.label} className="min-w-0 bg-foreground/20 px-[18px] py-3">
          <dt className="text-[12.5px] text-primary-foreground/80">{item.label}</dt>
          <dd className="mt-[3px] truncate text-[15px] font-medium" title={item.value}>
            {item.value}
          </dd>
          {item.hint && (
            <dd className="mt-px truncate text-[12.5px] text-primary-foreground/80" title={item.hint}>
              {item.hint}
            </dd>
          )}
        </div>
      ))}
    </dl>
  </div>
);

export default GestionResumen;
