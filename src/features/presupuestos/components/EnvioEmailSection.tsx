import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { buildPresupuestoEmailHtml, presupuestoEmailSubject } from "../emailTemplate";

interface EnvioEmailSectionProps {
  enviarEmail: boolean;
  onEnviarEmailChange: (value: boolean) => void;
  comunidad: string;
  adminName: string;
  adminEmail: string;
}

/** Confirmación de envío al cliente. El ojo despliega en la misma tarjeta el mensaje que se manda. */
const EnvioEmailSection = ({ enviarEmail, onEnviarEmailChange, comunidad, adminName, adminEmail }: EnvioEmailSectionProps) => {
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Label htmlFor="enviar-email" className="text-sm font-medium text-foreground">Enviar por email al cliente</Label>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Destinatario: <span className="font-medium text-foreground">{adminEmail || "el administrador"}</span>
          </p>
        </div>
        <Switch id="enviar-email" checked={enviarEmail} onCheckedChange={onEnviarEmailChange} />
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setPreviewOpen((v) => !v)}
        aria-expanded={previewOpen}
        aria-controls="email-preview"
        className="w-full gap-2"
      >
        {previewOpen ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        {previewOpen ? "Ocultar el mensaje" : "Ver el mensaje que se envía"}
      </Button>

      {previewOpen && (
        <div id="email-preview" className="overflow-hidden rounded-lg border">
          <p className="border-b bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Asunto:</span> {presupuestoEmailSubject(comunidad)}
          </p>
          <iframe
            title="Vista previa del email del presupuesto"
            srcDoc={buildPresupuestoEmailHtml(comunidad, adminName, true)}
            sandbox=""
            className="h-[420px] w-full bg-muted"
          />
        </div>
      )}
    </div>
  );
};

export default EnvioEmailSection;
