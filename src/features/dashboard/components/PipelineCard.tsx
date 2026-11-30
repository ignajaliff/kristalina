import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { COLOR_GLOBAL, type ServicioGlobal } from "../global";
import type { ComercialResumen } from "../hooks/useDashboardData";
import { Conteo } from "./Figuras";

const ETAPAS: { label: string; sub: string; clave: keyof ComercialResumen }[] = [
  { label: "Nuevos clientes", sub: "Este mes", clave: "nuevosClientes" },
  { label: "Presupuestos enviados", sub: "Pendientes de respuesta", clave: "presupuestosEnviados" },
  { label: "Presupuestos aceptados", sub: "Con contrato en curso", clave: "presupuestosAceptados" },
];

/** Pipeline comercial: cuánto aporta cada servicio en cada etapa. */
const PipelineCard = ({ servicios, className }: { servicios: ServicioGlobal[]; className?: string }) => {
  const [listo, setListo] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setListo(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section className={cn("min-w-0 animate-enter rounded-panel bg-card px-[22px] py-5 shadow-card", className)} style={{ animationDelay: "400ms" }}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-[17px] font-medium leading-[22px] tracking-[-0.01em]">Pipeline comercial</h2>
          <p className="text-[13px] leading-[18px] text-muted-foreground">Cuánto aporta cada servicio en cada etapa</p>
        </div>
        <ul className="flex flex-wrap items-center gap-3.5">
          {servicios.map((s) => (
            <li key={s.servicio.id} className="flex items-center gap-[7px] text-[12.5px] text-subtle">
              <span className={cn("h-2.5 w-2.5 rounded-[3px]", COLOR_GLOBAL[s.servicio.id].barra)} />
              {s.servicio.nombre}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-[22px] flex flex-col gap-5">
        {ETAPAS.map((etapa, j) => {
          const total = servicios.reduce((a, s) => a + s.comercial[etapa.clave], 0);
          const partes = servicios.map((s) => ({ s, n: s.comercial[etapa.clave] })).filter((p) => p.n > 0);
          return (
            <div key={etapa.clave} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-[18px] gap-y-2.5 md:grid-cols-[170px_minmax(0,1fr)_64px]">
              <div>
                <p className="text-sm font-medium">{etapa.label}</p>
                <p className="mt-0.5 text-[12.5px] text-muted-foreground">{etapa.sub}</p>
              </div>
              <div className="col-span-2 row-start-2 flex min-w-0 flex-col gap-[7px] md:col-span-1 md:row-start-auto">
                <div className={cn("flex h-4 gap-[3px] rounded-md", total === 0 && "bg-rail")}>
                  {partes.map((p, i) => (
                    <div
                      key={p.s.servicio.id}
                      title={`${p.s.servicio.nombre}: ${p.n}`}
                      className={cn("h-full rounded-md transition-[width] duration-[1200ms] ease-kr", COLOR_GLOBAL[p.s.servicio.id].barra)}
                      style={{ width: `${listo ? (p.n / total) * 100 : 0}%`, transitionDelay: `${400 + j * 120 + i * 80}ms` }}
                    />
                  ))}
                </div>
                <div className="flex gap-[3px] text-xs tabular-nums text-muted-foreground">
                  {total === 0 ? (
                    <span>Sin registros</span>
                  ) : (
                    partes.map((p) => (
                      <span key={p.s.servicio.id} className="whitespace-nowrap" style={{ width: `${(p.n / total) * 100}%` }}>
                        {p.n}
                      </span>
                    ))
                  )}
                </div>
              </div>
              <p className="kr-figure text-right text-[28px] leading-none tracking-[-0.04em]">
                <Conteo value={total} />
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default PipelineCard;
