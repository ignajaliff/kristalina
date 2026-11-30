import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface CapturaFooterProps {
  canBack: boolean;
  onBack: () => void;
  onPrimary: () => void;
  primaryLabel: string;
  primaryDisabled: boolean;
  saving: boolean;
}

/** Pie del asistente en escritorio: Atrás a la izquierda y la acción del paso a la derecha. */
export const CapturaFooterDesktop = ({ canBack, onBack, onPrimary, primaryLabel, primaryDisabled, saving }: CapturaFooterProps) => (
  <>
    <div>
      {canBack && (
        <Button type="button" variant="outline" onClick={onBack} disabled={saving} className="h-[46px] rounded-[14px] pl-3 pr-4 text-[15px]">
          <ArrowLeft strokeWidth={2} />
          Atrás
        </Button>
      )}
    </div>
    <Button type="button" onClick={onPrimary} disabled={primaryDisabled || saving} className="h-[46px] rounded-[14px] px-5 text-[15px] shadow-glow-sm">
      {saving && <Loader2 className="animate-spin" />}
      {primaryLabel}
      {!saving && <ArrowRight strokeWidth={2} />}
    </Button>
  </>
);

/** Botones fijos abajo en celular. */
export const CapturaFooterMobile = ({ canBack, onBack, onPrimary, primaryLabel, primaryDisabled, saving }: CapturaFooterProps) => (
  <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2.5 border-t border-border bg-card/90 px-4 pb-4 pt-3 font-sans backdrop-blur-[14px] md:hidden">
    {canBack && (
      <Button type="button" variant="outline" onClick={onBack} disabled={saving} aria-label="Atrás" className="h-[50px] w-[50px] shrink-0 rounded-[14px] p-0 [&_svg]:size-[18px]">
        <ArrowLeft strokeWidth={2} />
      </Button>
    )}
    <Button type="button" onClick={onPrimary} disabled={primaryDisabled || saving} className="h-[50px] flex-1 rounded-[14px] text-base shadow-glow-sm">
      {saving && <Loader2 className="animate-spin" />}
      {primaryLabel}
    </Button>
  </div>
);
