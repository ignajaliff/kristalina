import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type PillTone = "success" | "danger" | "info" | "warning" | "invoice" | "primary" | "neutral";

const TONE: Record<PillTone, { pill: string; dot: string }> = {
  success: { pill: "bg-success-soft text-success", dot: "bg-state-paid" },
  danger: { pill: "bg-destructive-soft text-destructive", dot: "bg-state-overdue" },
  info: { pill: "bg-info-soft text-info", dot: "bg-state-upcoming" },
  warning: { pill: "bg-warning-soft text-warning", dot: "bg-state-pending" },
  invoice: { pill: "bg-invoice-soft text-invoice", dot: "bg-state-invoiced" },
  primary: { pill: "bg-accent text-primary", dot: "bg-primary" },
  neutral: { pill: "bg-rail text-subtle", dot: "bg-faint" },
};

interface StatusPillProps {
  tone?: PillTone;
  /** Punto de color antes del texto. */
  dot?: boolean;
  size?: "sm" | "md";
  className?: string;
  children: ReactNode;
}

/** Píldora de estado (radio 999). Tonos: los cinco estados de pago, el color del servicio y neutro. */
const StatusPill = ({ tone = "neutral", dot, size = "sm", className, children }: StatusPillProps) => (
  <span
    className={cn(
      "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full font-medium",
      size === "sm" ? "h-6 px-2.5 text-[12.5px]" : "h-7 px-[11px] text-[13px]",
      TONE[tone].pill,
      className
    )}
  >
    {dot && <span className={cn("h-1.5 w-1.5 rounded-full", TONE[tone].dot)} />}
    {children}
  </span>
);

export default StatusPill;
