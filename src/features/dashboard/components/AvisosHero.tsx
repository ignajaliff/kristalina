import { useEffect, useState, type ElementType } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import "../dashboard.css";

export interface AvisoSlide {
  /** Cifra grande (p. ej. cantidad de edificios). */
  cifra: string;
  titulo: string;
  texto: string;
  cta?: { label: string; to: string };
  /** Tarjeta chica que elige este aviso. */
  icono: ElementType;
  resumen: string;
  resumenDetalle: string;
}

const DURACION_MS = 6000;

/** Carrusel de avisos con el degradado del servicio: avanza solo cada 6 s y se pausa con el cursor encima. */
const AvisosHero = ({ slides, etiqueta = "Avisos", className, style }: { slides: AvisoSlide[]; etiqueta?: string; className?: string; style?: React.CSSProperties }) => {
  const [actual, setActual] = useState(0);
  const [pausa, setPausa] = useState(false);
  const [vuelta, setVuelta] = useState(0);
  const indice = Math.min(actual, Math.max(slides.length - 1, 0));
  const varios = slides.length > 1;

  useEffect(() => {
    if (!varios || pausa || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => {
      setActual((i) => (i + 1) % slides.length);
      setVuelta((v) => v + 1);
    }, DURACION_MS);
    return () => window.clearTimeout(id);
  }, [varios, pausa, vuelta, slides.length]);

  const ir = (i: number) => {
    setActual(i);
    setVuelta((v) => v + 1);
  };

  return (
    <section
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
      style={style}
      aria-label={etiqueta}
      className={cn("relative min-h-[300px] animate-enter overflow-hidden rounded-card text-primary-foreground shadow-[0_22px_44px_-26px_hsl(var(--primary)/0.75)]", className)}
    >
      <div className="dash-hero-bg absolute inset-0 overflow-hidden" aria-hidden>
        <div className="dash-blob dash-drift-1 -right-[90px] -top-[150px] h-[340px] w-[340px] bg-[radial-gradient(circle,hsl(var(--card)/0.7),transparent_68%)] blur-[34px]" />
        <div className="dash-blob dash-drift-2 -bottom-[190px] -left-[120px] h-[360px] w-[360px] bg-[radial-gradient(circle,hsl(var(--foreground)/0.85),transparent_70%)] blur-[34px]" />
        <div className="dash-blob dash-drift-3 -top-[70px] left-[42%] h-[240px] w-[240px] bg-[radial-gradient(circle,hsl(var(--brand-from)/0.6),transparent_70%)] blur-[34px]" />
        <div className={cn("dash-drop absolute right-[34px] top-7 h-16 w-16", varios && "lg:right-[296px]")} />
        <div className="dash-noise opacity-55" />
      </div>

      <div className="relative flex h-full min-h-[300px] flex-wrap gap-[22px] px-[22px] py-5">
        <div className="flex min-w-0 flex-1 basis-[280px] flex-col">
          <span className="flex h-[30px] items-center gap-[7px] self-start rounded-full border border-card/30 bg-card/15 px-3 text-[12.5px] font-medium backdrop-blur-[10px]">
            <Bell className="h-3.5 w-3.5" strokeWidth={1.75} />
            {etiqueta}
          </span>

          <div className="relative min-h-[190px] flex-1" aria-live="polite">
            {slides.map((s, i) => (
              <div
                key={s.resumen}
                aria-hidden={i !== indice}
                className={cn(
                  "absolute inset-x-0 bottom-0 transition-[opacity,transform] duration-700 ease-kr",
                  i === indice ? "opacity-100" : "pointer-events-none translate-y-2.5 opacity-0"
                )}
              >
                <div className="flex flex-wrap items-baseline gap-3">
                  <p className="text-[80px] font-light leading-[.9] tracking-[-0.06em] tabular-nums">{s.cifra}</p>
                  <p className="text-[19px] font-medium leading-6 tracking-[-0.015em]">{s.titulo}</p>
                </div>
                <p className="mt-3 max-w-[42ch] text-pretty text-[13.5px] leading-5 text-primary-foreground/90">{s.texto}</p>
                {s.cta && (
                  <Link
                    to={s.cta.to}
                    tabIndex={i === indice ? 0 : -1}
                    className="mt-4 inline-flex h-9 items-center gap-2 rounded-full bg-card px-4 text-[13.5px] font-medium text-primary shadow-[0_8px_20px_-8px_hsl(var(--foreground)/0.5)] transition-transform duration-200 hover:translate-x-0.5"
                  >
                    {s.cta.label}
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </Link>
                )}
              </div>
            ))}
          </div>

          {varios && (
            <div className="mt-[18px] flex max-w-[200px] gap-1.5">
              {slides.map((s, i) => (
                <button key={s.resumen} type="button" onClick={() => ir(i)} aria-label={`Ver aviso ${i + 1}`} className="h-3.5 flex-1 py-[5px]">
                  <div className="h-[3px] overflow-hidden rounded-full bg-card/30">
                    {i === indice ? (
                      <div key={vuelta} className="dash-seg-fill h-full rounded-full bg-card" style={{ animationPlayState: pausa ? "paused" : "running" }} />
                    ) : (
                      <div className={cn("h-full rounded-full bg-card", i < indice ? "w-full" : "w-0")} />
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {varios && (
          <div className="hidden w-[250px] shrink-0 flex-col justify-end gap-2.5 lg:flex">
            {slides.map((s, i) => {
              const on = i === indice;
              return (
                <button
                  key={s.resumen}
                  type="button"
                  onClick={() => ir(i)}
                  aria-pressed={on}
                  className={cn(
                    "flex items-center gap-3 rounded-[18px] border p-3.5 text-left backdrop-blur-[14px] transition-all duration-500 ease-kr",
                    on ? "border-card/90 bg-card/95 text-foreground shadow-[0_16px_30px_-14px_hsl(var(--foreground)/0.45)]" : "border-card/30 bg-card/10 text-primary-foreground"
                  )}
                >
                  <span className={cn("flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full text-primary-foreground transition-colors duration-500", on ? "bg-primary" : "bg-card/15")}>
                    <s.icono className="h-[17px] w-[17px]" strokeWidth={1.75} />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-medium leading-[18px]">{s.resumen}</span>
                    <span className="text-[12.5px] leading-4 opacity-80">{s.resumenDetalle}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default AvisosHero;
