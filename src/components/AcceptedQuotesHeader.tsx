
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";

const AcceptedQuotesHeader = () => {
  return (
    <div className="bg-card border-b border-border px-8 py-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-success/10 rounded-lg">
          <CheckCircle className="h-6 w-6 text-success" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Presupuestos Aceptados
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Revisa los presupuestos que han sido aprobados por los clientes
          </p>
        </div>
      </div>
    </div>
  );
};

export default AcceptedQuotesHeader;
