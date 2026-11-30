import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type KpiTone = "neutral" | "success" | "danger" | "info" | "warning" | "invoice";

const FONDO: Record<KpiTone, string> = {
  neutral: "bg-muted shadow-[inset_0_0_0_1px_hsl(var(--line))]",
  success: "bg-success-soft/60 shadow-[inset_0_0_0_1px_hsl(var(--success)/0.14)]",
  danger: "bg-destructive-soft",
  info: "bg-info-soft",
  warning: "bg-warning-soft",
  invoice: "bg-invoice-soft",
};

interface EdificioKpiProps {
  label: string;
  value: ReactNode;
  /** Fondo de la mini tarjeta. */
  tone?: KpiTone;
  /** Color del valor (ej. "text-success"). */
  valueClass?: string;
}

/** Mini tarjeta de dato (etiqueta chica + valor) para resúmenes dentro de una tarjeta. */
const EdificioKpi = ({ label, value, tone = "neutral", valueClass }: EdificioKpiProps) => (
  <div className={cn("min-w-0 rounded-[14px] px-3 py-2.5", FONDO[tone])}>
    <p className="truncate text-xs text-muted-foreground">{label}</p>
    <p className={cn("mt-[3px] truncate text-base font-medium leading-5 tabular-nums text-foreground", valueClass)}>{value}</p>
  </div>
);

export default EdificioKpi;
