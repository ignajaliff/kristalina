import { useState } from "react";
import { cn } from "@/lib/utils";
import type { TipoEdificio } from "../metrics";

const COLORES = ["bg-chart-1 brightness-[.8]", "bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-5", "bg-rail"];
const MAX_PUNTOS = 100;

/** Matriz de puntos: cada punto es un cliente (edificio en gestión), con su color por tipo. */
const TipoEdificioCard = ({ tipos, className, style }: { tipos: TipoEdificio[]; className?: string; style?: React.CSSProperties }) => {
  const [resaltado, setResaltado] = useState<string | null>(null);
  const total = tipos.reduce((a, t) => a + t.n, 0);
  // Con muchos clientes un punto representa a varios, para que la matriz siga entrando.
  const porPunto = Math.max(1, Math.ceil(total / MAX_PUNTOS));
  const puntos = tipos.flatMap((t, i) => Array.from({ length: Math.ceil(t.n / porPunto) }, () => ({ tipo: t.label, color: COLORES[Math.min(i, COLORES.length - 1)] })));

  return (
    <section style={style} className={cn("min-w-0 animate-enter rounded-card bg-card px-[22px] py-5 shadow-card", className)}>
      <div className="flex flex-col gap-1">
        <h2 className="text-[17px] font-medium leading-[22px] tracking-[-0.01em]">Tipo de edificio</h2>
        <p className="text-[13px] leading-[18px] text-muted-foreground">
          {porPunto === 1 ? "Cada punto es un cliente" : `Cada punto son ${porPunto} clientes`}
        </p>
      </div>

      {total === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Sin datos todavía</p>
      ) : (
        <div className="mb-4 mt-[18px] grid max-w-[270px] grid-cols-10 gap-1.5" aria-hidden>
          {puntos.map((p, i) => (
            <span
              key={i}
              style={{ animationDelay: `${200 + i * 14}ms` }}
              className={cn("block aspect-square animate-pop rounded-full transition-opacity duration-200", p.color, resaltado && resaltado !== p.tipo && "opacity-[.16]")}
            />
          ))}
        </div>
      )}

      <ul className="flex flex-col gap-0.5" onMouseLeave={() => setResaltado(null)}>
        {tipos.map((t, i) => (
          <li
            key={t.label}
            onMouseEnter={() => setResaltado(t.label)}
            className="-mx-2 flex cursor-default items-center gap-2.5 rounded-[10px] px-2 py-[5px] text-[13px] transition-colors duration-200 hover:bg-secondary"
          >
            <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", COLORES[Math.min(i, COLORES.length - 1)])} />
            <span className="flex-1 text-subtle">{t.label}</span>
            <span className="tabular-nums text-muted-foreground">{t.n}</span>
            <span className="w-9 text-right font-medium tabular-nums">{total ? Math.round((t.n / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default TipoEdificioCard;
