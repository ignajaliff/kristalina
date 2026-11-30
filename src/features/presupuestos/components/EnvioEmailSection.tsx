import { useState } from "react";
import { Eye } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import PreviewDialog from "@/components/layout/PreviewDialog";
import { buildPresupuestoEmailHtml, presupuestoEmailSubject } from "../emailTemplate";

interface EnvioEmailSectionProps {
  enviarEmail: boolean;
  onEnviarEmailChange: (value: boolean) => void;
  comunidad: string;
  adminName: string;
  adminEmail: string;
}

/** Confirmación de envío al cliente. "Ver el mensaje" abre en una ventana el email real que se manda. */
const EnvioEmailSection = ({ enviarEmail, onEnviarEmailChange, comunidad, adminName, adminEmail }: EnvioEmailSectionProps) => {
  const [previewOpen, setPreviewOpen] = useState(false);
  const destinatario = adminEmail || "el administrador";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3.5">
        <div className="min-w-0">
          <Label htmlFor="enviar-email" className="text-sm font-medium text-foreground">
            Enviar por email al cliente
          </Label>
          <p className="mt-0.5 break-words text-[12.5px] text-muted-foreground">
            Destinatario: <span className="font-medium text-foreground">{destinatario}</span>
          </p>
        </div>
        <Switch id="enviar-email" checked={enviarEmail} onCheckedChange={onEnviarEmailChange} />
      </div>

      <button
        type="button"
        onClick={() => setPreviewOpen(true)}
        className="flex h-10 items-center justify-center gap-2 rounded-xl border border-input bg-card text-[13.5px] font-medium text-foreground transition-colors duration-200 hover:border-foreground"
      >
        <Eye className="h-[15px] w-[15px]" strokeWidth={1.75} />
        Ver el mensaje que se envía
      </button>

      <PreviewDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        recipient={`Para: ${destinatario}`}
        subject={presupuestoEmailSubject(comunidad)}
        html={buildPresupuestoEmailHtml(comunidad, adminName, true)}
        footnote="Vista previa del mensaje, con el presupuesto como adjunto."
      />
    </div>
  );
};

export default EnvioEmailSection;
