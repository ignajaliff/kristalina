import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GestionPageStateProps {
  loading: boolean;
  /** Mensaje cuando no hay registro para mostrar. */
  message?: string;
  onBack: () => void;
}

/** Estados de carga / no encontrado de las páginas de Gestión de pagos. */
const GestionPageState = ({ loading, message = "No se encontró el edificio.", onBack }: GestionPageStateProps) =>
  loading ? (
    <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
      <Loader2 className="h-4 w-4 animate-spin" /> Cargando...
    </div>
  ) : (
    <div className="py-20 text-center">
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button variant="outline" className="mt-4" onClick={onBack}>
        Volver a gestión de pagos
      </Button>
    </div>
  );

export default GestionPageState;
