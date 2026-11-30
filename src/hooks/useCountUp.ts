import { useEffect, useState } from "react";

/**
 * Cuenta desde 0 hasta `target` (dashboards). Si el usuario pidió menos movimiento, muestra el valor final.
 * Devuelve el valor ya redondeado según `decimals`.
 */
export const useCountUp = (target: number, { duration = 1500, decimals = 0 }: { duration?: number; decimals?: number } = {}) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const safe = Number.isFinite(target) ? target : 0;
    if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || safe === 0) {
      setValue(safe);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(safe * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
};
