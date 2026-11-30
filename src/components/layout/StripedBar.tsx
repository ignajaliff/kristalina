import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface StripedBarProps {
  /** Porcentaje 0–100. */
  value: number;
  /** Clase de color del relleno (ej. "bg-state-paid", "bg-primary"). */
  barClass?: string;
  /** Clase de la pista. */
  trackClass?: string;
  /** Las rayas avanzan (dashboards). */
  animated?: boolean;
  /** Sin trama: barra lisa. */
  plain?: boolean;
  className?: string;
  label?: string;
}

/** Barra de progreso gruesa y redondeada con trama diagonal; crece desde 0 al aparecer. */
const StripedBar = ({ value, barClass = "bg-primary", trackClass = "bg-rail", animated, plain, className, label }: StripedBarProps) => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const pct = Math.max(0, Math.min(100, value));

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      aria-label={label}
      className={cn("h-2.5 w-full overflow-hidden rounded-full", trackClass, className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-[1300ms] ease-kr", barClass, !plain && "kr-stripes", !plain && animated && "animate-stripes")}
        style={{ width: `${ready ? pct : 0}%` }}
      />
    </div>
  );
};

export default StripedBar;
