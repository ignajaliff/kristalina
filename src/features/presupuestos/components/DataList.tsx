import type { ReactNode } from "react";
import { fieldLabelClass } from "@/components/layout/styles";

export interface DataItem {
  label: string;
  value: ReactNode;
}

/** Pares etiqueta/valor de solo lectura, en filas separadas por una línea. */
const DataList = ({ items }: { items: DataItem[] }) => (
  <dl className="divide-y">
    {items.map((item) => (
      <div key={item.label} className="flex items-start justify-between gap-4 px-5 py-2.5">
        <dt className={`${fieldLabelClass} shrink-0 pt-0.5`}>{item.label}</dt>
        <dd className="min-w-0 break-words text-right text-sm font-medium text-foreground">{item.value}</dd>
      </div>
    ))}
  </dl>
);

export default DataList;
