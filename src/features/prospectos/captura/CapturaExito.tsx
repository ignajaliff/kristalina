import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CapturaExitoProps {
  communityName: string;
  /** Ruta de la lista de prospectos del rol actual. */
  listPath: string;
  onRestart: () => void;
}

/** Pantalla final del asistente: "Cliente guardado". */
const CapturaExito = ({ communityName, listPath, onRestart }: CapturaExitoProps) => (
  <div role="status" className="flex min-h-[420px] flex-col items-center justify-center gap-2.5 px-2 pb-2 pt-6 text-center">
    <div className="bg-brand mb-2.5 flex h-[76px] w-[76px] animate-pop items-center justify-center rounded-full text-primary-foreground shadow-glow">
      <Check className="h-[34px] w-[34px]" strokeWidth={2.5} />
    </div>
    <h2 className="text-[26px] font-medium leading-[1.2] tracking-[-0.025em] text-foreground">Cliente guardado</h2>
    <p className="max-w-[40ch] text-sm leading-5 text-muted-foreground">Los datos del cliente han sido guardados correctamente.</p>
    <p className="text-sm font-medium leading-5 text-foreground">{communityName}</p>
    <div className="mt-4 flex flex-wrap justify-center gap-2.5">
      <Button type="button" variant="outline" onClick={onRestart} className="h-[46px] rounded-[14px] px-[18px] text-[15px]">
        Capturar otro cliente
      </Button>
      <Button asChild className="h-[46px] rounded-[14px] px-5 text-[15px] shadow-glow-sm">
        <Link to={listPath}>
          Ver prospectos
          <ArrowRight strokeWidth={2} />
        </Link>
      </Button>
    </div>
  </div>
);

export default CapturaExito;
