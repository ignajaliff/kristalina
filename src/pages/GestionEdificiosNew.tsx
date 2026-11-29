import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import PageShell from "@/components/layout/PageShell";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Building2, SearchIcon, MapPin, Users, DollarSign, Phone, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

interface PagoRecord {
  mes: number;
  fecha_pago: string;
  monto: number;
  pagado: boolean;
  fecha_emision?: string | null;
  es_inmediato?: boolean;
}

interface GestionItem {
  id: string;
  communityname: string | null;
  adminname: string | null;
  adminemail: string | null;
  managementcompany: string | null;
  buildingaddress: string | null;
  comuna: string | null;
  region: string | null;
  buildingtype: string | null;
  units: number | null;
  additional_at: any;
  data_presupuesto: any;
  data_contrato: any;
  mesrenting: number;
  monto_renting: number | null;
  metodo_cobro: string;
  pagos: PagoRecord[] | null;
  fechapago: string;
  estadopago: string;
  created_at: string;
  updated_at: string;
  vendedor_id: string | null;
}

// Estado dinámico según la fecha de hoy y el método de cobro (igual que en Gestión de Pagos)
const computeEstado = (pago: PagoRecord, metodoCobro: string): string => {
  if (pago.pagado) return "Mes pagado";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [year, month, day] = pago.fecha_pago.split("-").map(Number);
  const fechaPago = new Date(year, month - 1, day);

  if (metodoCobro === "Emisión de Factura" && !pago.es_inmediato) {
    if (pago.fecha_emision) {
      const emisionDate = new Date(pago.fecha_emision + "T00:00:00");
      const nextMonth1st = new Date(emisionDate.getFullYear(), emisionDate.getMonth() + 1, 1);
      if (today >= nextMonth1st) return "En fecha/No pagado";
      return "Factura Emitida";
    }
    // Ventana de emisión: día 28 del mes ANTERIOR a la fecha de pago (no el 1°).
    const ventanaEmision = new Date(fechaPago.getFullYear(), fechaPago.getMonth() - 1, 28);
    if (today >= ventanaEmision) return "Factura no Emitida";
    return "No en fecha";
  }
  return today >= fechaPago ? "En fecha/No pagado" : "No en fecha";
};

const getCurrentEstado = (item: GestionItem): string => {
  const pagos = Array.isArray(item.pagos) ? [...item.pagos].sort((a, b) => a.mes - b.mes) : [];
  if (pagos.length === 0) return item.estadopago;
  const nextPending = pagos.find(p => !p.pagado);
  if (!nextPending) return "Mes pagado";
  return computeEstado(nextPending, item.metodo_cobro);
};

const getEstadoBadgeClasses = (estado: string): string => {
  switch (estado) {
    case "Mes pagado":
      return "bg-success/10 text-success border-success/20 hover:bg-success/10";
    case "En fecha/No pagado":
      return "bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/10";
    case "No en fecha":
      return "bg-info/10 text-info border-info/20 hover:bg-info/10";
    case "Factura no Emitida":
      return "bg-warning/10 text-warning border-warning/30 hover:bg-warning/10";
    case "Factura Emitida":
      return "bg-accent text-primary border-primary/20 hover:bg-accent";
    default:
      return "bg-muted text-muted-foreground border-border hover:bg-muted";
  }
};

const GestionEdificiosNew = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const { data: gestionItems, isLoading } = useQuery({
    queryKey: ['gestion-edificios'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('gestion')
        .select('*, pagos(*)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as GestionItem[];
    },
  });

  const filteredItems = gestionItems?.filter(item => {
    const searchLower = searchTerm.toLowerCase();
    return (
      (item.communityname || '').toLowerCase().includes(searchLower) ||
      (item.adminname || '').toLowerCase().includes(searchLower) ||
      (item.buildingaddress || '').toLowerCase().includes(searchLower)
    );
  }) || [];

  return (
    <PageShell title="Gestión de edificios" description="Visualiza y gestiona la información de cada edificio instalado">

        {/* Search */}
        <Card className="border border-border shadow-sm bg-card rounded-xl overflow-hidden">
          <CardContent className="p-4 md:p-6">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por comunidad, administrador o dirección..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-10 border-border bg-muted/50 text-sm focus:ring-1 focus:ring-ring"
              />
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="flex items-center gap-2.5 px-1">
          <div className="p-1.5 bg-muted/50 rounded-md border border-border">
            <Building2 className="h-4 w-4 text-primary" strokeWidth={1.75} />
          </div>
          <p className="text-base font-semibold text-foreground">
            {filteredItems.length} Edificio{filteredItems.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Cards Grid */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-48 gap-2">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
            <span className="text-xs font-medium text-muted-foreground">Cargando...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 gap-2">
            <Building2 className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-xs font-medium text-muted-foreground">No se encontraron edificios</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => {
              const cliente = {
                communityname: item.communityname,
                buildingtype: item.buildingtype,
                buildingaddress: item.buildingaddress,
                adminname: item.adminname,
                units: item.units,
                comuna: item.comuna,
              };
              const estado = getCurrentEstado(item);
              const moneda = item.data_presupuesto?.datos_presupuesto?.moneda;
              const montoFmt = item.monto_renting != null
                ? (moneda === "UF"
                    ? `${Number(item.monto_renting).toLocaleString("es-CL")} UF`
                    : `$${Number(item.monto_renting).toLocaleString("es-CL")}`)
                : "N/A";
              return (
                <Card
                  key={item.id}
                  onClick={() => navigate(`/admin/edificios/${item.id}`)}
                  className="border border-border shadow-sm bg-card rounded-xl overflow-hidden cursor-pointer transition-all hover:shadow-md hover:border-input group"
                >
                  <CardContent className="p-6 space-y-4">
                    {/* Building Name */}
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-lg bg-accent shrink-0">
                        <Building2 className="h-5 w-5 text-primary" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          {cliente.communityname || 'Sin nombre'}
                        </h3>
                        <p className="text-xs text-muted-foreground font-medium">{cliente.buildingtype || 'Edificio'}</p>
                      </div>
                    </div>

                    {/* Estado: en su propia línea para que no se corte al angostar la tarjeta */}
                    <Badge className={cn(
                      "font-medium text-xs w-fit whitespace-nowrap",
                      getEstadoBadgeClasses(estado)
                    )}>
                      {estado}
                    </Badge>

                    {/* Details */}
                    <div className="space-y-2.5 pt-1">
                      {cliente.buildingaddress && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          <p className="text-xs text-muted-foreground truncate">{cliente.buildingaddress}</p>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <p className="text-xs text-muted-foreground">{cliente.adminname || 'N/A'}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <p className="text-xs font-semibold text-foreground">{montoFmt}/mes</p>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="pt-3 border-t border-border">
                      <p className="text-xs text-muted-foreground font-medium">
                        {cliente.units ? `${cliente.units} unidades` : ''}{cliente.units && cliente.comuna ? ' · ' : ''}{cliente.comuna || ''}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
    </PageShell>
  );
};

export default GestionEdificiosNew;
