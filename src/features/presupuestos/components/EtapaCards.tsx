import { cn } from "@/lib/utils";
import { ETAPAS, ORDEN_ETAPAS, type Etapa } from "../registro";

export type FiltroEtapa = Etapa | "";

interface EtapaCardsProps {
  value: FiltroEtapa;
  onChange: (value: FiltroEtapa) => void;
  /** Cantidad de registros por etapa (ya filtrados por búsqueda y vendedor). */
  conteo: Record<Etapa, number>;
  total: number;
}

/** Las cuatro tarjetas de etapa que filtran la lista: Todos + las tres etapas del seguimiento. */
const EtapaCards = ({ value, onChange, conteo, total }: EtapaCardsProps) => {
  const cards: { key: FiltroEtapa; paso: string; label: string; descripcion: string; n: number }[] = [
    { key: "", paso: "·", label: "Todos", descripcion: "Presupuestos y contratos activos", n: total },
    ...ORDEN_ETAPAS.map((etapa) => ({
      key: etapa as FiltroEtapa,
      paso: String(ETAPAS[etapa].paso),
      label: ETAPAS[etapa].label,
      descripcion: ETAPAS[etapa].descripcion,
      n: conteo[etapa],
    })),
  ];

  return (
    <div role="group" aria-label="Filtrar por etapa" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      {cards.map((card, i) => {
        const active = value === card.key;
        return (
          <button
            key={card.key || "todos"}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(card.key)}
            style={{ animationDelay: `${i * 60}ms` }}
            className={cn(
              "flex animate-enter flex-col items-start gap-1.5 rounded-[18px] px-4 py-3.5 text-left transition-[background-color,color,box-shadow] duration-200",
              active ? "bg-foreground text-card shadow-float" : "bg-card text-foreground shadow-control hover:shadow-control-hover"
            )}
          >
            <span className="flex items-center gap-2 text-[13px] font-medium opacity-90">
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11.5px] font-semibold",
                  active ? "bg-card/20 text-card" : "bg-rail text-subtle"
                )}
              >
                {card.paso}
              </span>
              {card.label}
            </span>
            <span className="kr-figure text-[30px] leading-none">{card.n}</span>
            <span className="text-[12.5px] opacity-80">{card.descripcion}</span>
          </button>
        );
      })}
    </div>
  );
};

export default EtapaCards;
