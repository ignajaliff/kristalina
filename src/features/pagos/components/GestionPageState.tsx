import { Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageState from "@/components/layout/PageState";

interface GestionPageStateProps {
  loading: boolean;
  /** Mensaje cuando no hay registro para mostrar. */
  message?: string;
  onBack: () => void;
}

/** Estados de carga / no encontrado de las páginas de Gestión de pagos. */
const GestionPageState = ({ loading, message = "No se encontró el edificio.", onBack }: GestionPageStateProps) =>
  loading ? (
    <PageState variant="loading" />
  ) : (
    <PageState
      icon={Building2}
      title={message}
      action={
        <Button variant="outline" onClick={onBack}>
          Volver a gestión de pagos
        </Button>
      }
    />
  );

export default GestionPageState;
