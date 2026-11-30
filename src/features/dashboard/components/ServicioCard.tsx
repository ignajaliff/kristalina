import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import StripedBar from "@/components/layout/StripedBar";
import { cn } from "@/lib/utils";
import { COLOR_GLOBAL, type ServicioGlobal } from "../global";
import { avanceDeCobro } from "../metrics";
import { Conteo, MontoFigura } from "./Figuras";

const ALTO_LOGO = { k1: 32, klean: 34, katharos: 24 } as const;

/** Resumen de un servicio en el panel global: logo, cobrado del mes y tres indicadores. */
const ServicioCard = ({ datos, className, style }: { datos: ServicioGlobal; className?: string; style?: React.CSSProperties }) => {
  const { servicio, resumen, edificios, comercial, sinDatos } = datos;
  const color = COLOR_GLOBAL[servicio.id];
  const { pct, base } = avanceDeCobro(resumen.pagado, resumen.total);
  const stats = [
    { k: "En gestión", v: edificios },
    { k: "Nuevos clientes", v: comercial.nuevosClientes },
    { k: "Presupuestos pendientes", v: comercial.presupuestosEnviados },
  ];

  return (
    <section style={style} className={cn("flex min-w-0 animate-enter flex-col gap-[18px] rounded-panel bg-card px-[22px] py-5 shadow-card transition-shadow duration-300 hover:shadow-card-hover", className)}>
      <div className="flex min-h-[42px] items-center justify-between gap-3">
        <img src={servicio.logo} alt={servicio.nombre} style={{ height: ALTO_LOGO[servicio.id] }} className="block w-auto" />
        <Link
          to={servicio.ruta}
          title={`Abrir dashboard de ${servicio.nombre}`}
          className={cn("flex h-[34px] shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-[filter] duration-200 hover:brightness-95", color.tinte, color.texto)}
        >
          Abrir
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
        </Link>
      </div>

      <div>
        <p className="text-[12.5px] text-muted-foreground">Cobrado este mes</p>
        <p className="kr-figure mt-1 text-[32px] leading-none">
          <MontoFigura montos={resumen.pagado.montos} ufClassName="text-subtle" />
        </p>
        <div className="mt-3 flex items-center gap-2.5">
          <StripedBar value={pct} barClass={color.barra} animated className="h-2 flex-1" label={`Cobrado de ${servicio.nombre}`} />
          <span className={cn("text-[12.5px] font-medium tabular-nums", sinDatos || resumen.total.n === 0 ? "text-muted-foreground" : color.texto)}>
            {sinDatos ? "Sin datos todavía" : resumen.total.n === 0 ? "Sin pagos este mes" : `${Math.round(pct)}% ${base === "dinero" ? "cobrado" : "de los pagos"}`}
          </span>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-[14px] bg-line">
        {stats.map((s) => (
          <div key={s.k} className="bg-card pb-0.5 pr-1 pt-2.5 [&:not(:first-child)]:pl-3">
            <dd className="text-[22px] leading-[26px] tracking-[-0.03em]">
              <Conteo value={s.v} />
            </dd>
            <dt className="mt-0.5 text-xs leading-4 text-muted-foreground">{s.k}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default ServicioCard;
