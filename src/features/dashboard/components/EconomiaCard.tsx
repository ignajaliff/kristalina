import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatClpCorto, formatMontos, formatUf, mesTexto } from "../format";
import { COLOR_GLOBAL, type ServicioGlobal } from "../global";
import { avanceDeCobro, promedioPorPago, sumarResumenes } from "../metrics";
import { Conteo, MontoFigura } from "./Figuras";
import "../dashboard.css";

const ALTO_BARRAS = 112;

/** Economía global: lo cobrado del mes entre los tres servicios, sobre grafito. */
const EconomiaCard = ({ servicios, className }: { servicios: ServicioGlobal[]; className?: string }) => {
  const [listo, setListo] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setListo(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const total = sumarResumenes(servicios.map((s) => s.resumen));
  const { pct, base } = avanceDeCobro(total.pagado, total.total);
  const edificios = servicios.reduce((a, s) => a + s.edificios, 0);

  // Barras por mes: se miden en pesos; si no hay pesos en ningún mes, en UF.
  const cantidadMeses = servicios[0]?.meses.length ?? 0;
  const usaUf = servicios.every((s) => s.meses.every((m) => m.montos.clp === 0)) && servicios.some((s) => s.meses.some((m) => m.montos.uf > 0));
  const valor = (m: { clp: number; uf: number }) => (usaUf ? m.uf : m.clp);
  const meses = Array.from({ length: cantidadMeses }, (_, i) => {
    const partes = servicios.map((s) => ({ id: s.servicio.id, v: valor(s.meses[i].montos) }));
    const suma = partes.reduce((a, p) => a + p.v, 0);
    const uf = servicios.reduce((a, s) => a + s.meses[i].montos.uf, 0);
    return { etiqueta: servicios[0].meses[i].etiqueta, actual: servicios[0].meses[i].actual, partes, suma, uf };
  });
  const maximo = Math.max(...meses.map((m) => m.suma), 0);

  const stats = [
    { k: "Por cobrar", v: formatMontos(total.porCobrar.montos) },
    { k: "Vencido", v: formatMontos(total.vencido.montos), alerta: total.vencido.n > 0 },
    { k: "Edificios en gestión", v: <Conteo value={edificios} /> },
    { k: "Promedio por edificio", v: formatMontos(promedioPorPago(total.total)) },
  ];

  return (
    <section className={cn("relative min-w-0 animate-enter overflow-hidden rounded-panel bg-graphite-to text-primary-foreground shadow-[0_26px_50px_-30px_hsl(var(--graphite-to)/0.9)]", className)} style={{ animationDelay: "50ms" }}>
      <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-graphite-from to-graphite-to" aria-hidden>
        <div className="dash-blob dash-drift-2 -left-[90px] -top-[120px] h-80 w-80 bg-[radial-gradient(circle,hsl(var(--k1-chart)/0.6),transparent_70%)] blur-[46px]" />
        <div className="dash-blob dash-drift-1 -right-20 -top-[60px] h-[300px] w-[300px] bg-[radial-gradient(circle,hsl(var(--katharos-from)/0.65),transparent_70%)] blur-[46px]" />
        <div className="dash-blob dash-drift-3 -bottom-[190px] left-[35%] h-80 w-80 bg-[radial-gradient(circle,hsl(var(--klean-chart)/0.5),transparent_70%)] blur-[46px]" />
        <div className="dash-noise opacity-45" />
      </div>

      <div className="relative flex h-full flex-col gap-5 px-6 py-[22px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex h-[30px] items-center gap-[7px] rounded-full border border-card/20 bg-card/10 px-3 text-[12.5px] font-medium backdrop-blur-[10px]">
            <Wallet className="h-3.5 w-3.5" strokeWidth={1.75} />
            Economía global
          </span>
          <span className="text-[13px] text-primary-foreground/75">{mesTexto()}</span>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-3.5">
            <MontoFigura montos={total.pagado.montos} className="text-[44px] font-light leading-none tracking-[-0.05em] md:text-[58px]" ufClassName="text-primary-foreground/80" />
            {total.total.n > 0 && (
              <span className="flex h-7 items-center rounded-full bg-card px-[11px] text-[12.5px] font-medium text-success">
                {Math.round(pct)}% {base === "dinero" ? "cobrado" : "de los pagos"}
              </span>
            )}
          </div>
          <p className="mt-2.5 text-sm text-primary-foreground/80">
            Cobrado este mes entre los tres servicios, de <span className="font-medium text-primary-foreground">{formatMontos(total.total.montos)}</span> esperados
          </p>
        </div>

        <div className="flex h-3 gap-[3px] overflow-hidden rounded-full bg-card/10" aria-hidden>
          {servicios.map((s, i) => (
            <div
              key={s.servicio.id}
              className={cn("kr-stripes h-full rounded-full transition-[width] duration-[1300ms] ease-kr", COLOR_GLOBAL[s.servicio.id].enOscuro)}
              style={{ width: `${listo ? avanceDeCobro(s.resumen.pagado, total.total).pct : 0}%`, transitionDelay: `${300 + i * 150}ms` }}
            />
          ))}
        </div>

        <ul className="-mt-1.5 flex flex-wrap gap-x-[22px] gap-y-2">
          {servicios.map((s) => (
            <li key={s.servicio.id}>
              <Link to={s.servicio.ruta} className="flex items-center gap-2 text-[13px] text-primary-foreground transition-opacity duration-200 hover:opacity-80">
                <span className={cn("h-[9px] w-[9px] rounded-full", COLOR_GLOBAL[s.servicio.id].enOscuro)} />
                <span className="text-primary-foreground/80">{s.servicio.nombre}</span>
                {s.sinDatos ? (
                  <span className="text-primary-foreground/65">Sin datos todavía</span>
                ) : (
                  <>
                    <span className="font-medium tabular-nums">{formatMontos(s.resumen.pagado.montos)}</span>
                    <span className="tabular-nums text-primary-foreground/65">{Math.round(avanceDeCobro(s.resumen.pagado, total.pagado).pct)}%</span>
                  </>
                )}
              </Link>
            </li>
          ))}
        </ul>

        <div>
          <p className="mb-2.5 text-[12.5px] text-primary-foreground/70">Cobrado por mes{usaUf ? " (UF)" : ""}</p>
          {maximo === 0 ? (
            <p className="flex h-[152px] items-center justify-center text-sm text-primary-foreground/65">Todavía no hay pagos confirmados en los últimos meses</p>
          ) : (
            <div className="grid h-[152px] items-end gap-3.5" style={{ gridTemplateColumns: `repeat(${meses.length}, minmax(0, 1fr))` }}>
              {meses.map((m, i) => (
                <div key={m.etiqueta + i} className="flex h-full min-w-0 flex-col items-center justify-end gap-1.5">
                  <span className={cn("whitespace-nowrap text-[11.5px] leading-[14px] tabular-nums", m.actual ? "text-primary-foreground" : "text-primary-foreground/65")}>
                    {usaUf ? formatUf(m.suma) : formatClpCorto(m.suma)}
                  </span>
                  <div
                    className={cn("flex w-full max-w-12 flex-col-reverse gap-0.5 transition-[height] duration-[1100ms] ease-kr", !m.actual && "opacity-60")}
                    style={{ height: listo ? (m.suma / maximo) * ALTO_BARRAS : 0, transitionDelay: `${300 + i * 70}ms` }}
                  >
                    {m.partes.filter((p) => p.v > 0).map((p) => (
                      <div key={p.id} className={cn("min-h-0 rounded-[5px]", COLOR_GLOBAL[p.id].enOscuro)} style={{ flex: p.v }} />
                    ))}
                  </div>
                  <span className={cn("text-[11.5px] leading-[14px]", m.actual ? "text-primary-foreground" : "text-primary-foreground/65")}>{m.etiqueta}</span>
                </div>
              ))}
            </div>
          )}
          {!usaUf && meses.some((m) => m.uf > 0) && <p className="mt-2 text-[11.5px] text-primary-foreground/60">Las barras muestran pesos; los pagos en UF no se suman.</p>}
        </div>

        <dl className="mt-auto grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-card/10 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.k} className="bg-graphite-to/55 px-3.5 py-3">
              <dt className="text-[12.5px] text-primary-foreground/70">{s.k}</dt>
              <dd className={cn("mt-1 text-lg leading-[22px] tracking-[-0.02em] tabular-nums", s.alerta && "text-destructive-border")}>{s.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default EconomiaCard;
