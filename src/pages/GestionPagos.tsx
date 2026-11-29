import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

import PageShell from "@/components/layout/PageShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CalendarIcon, FilterIcon, PlusIcon, SearchIcon, CheckCircle, Building2, TrendingUp, Users, Edit, FileText, Send, Loader2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import EstadoPagoBadge from "@/features/pagos/components/EstadoPagoBadge";
import { useFacturaEmailStatus } from "@/features/pagos/emailStatusStore";
import { getRelevantPago } from "@/features/pagos/estado";
import { formatMonto, formatPaymentDate } from "@/features/pagos/format";
import { GESTION_QUERY_KEY } from "@/features/pagos/hooks/useGestionPagos";
import type { GestionItem } from "@/features/pagos/types";

// Popups reemplazados por páginas: /admin/gestion/nuevo, /:id/editar,
// /:id/pagos/:mes/confirmar y /:id/pagos/:mes/emitir-factura (lógica en src/features/pagos/).

const GestionEdificios = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [monthFilter, setMonthFilter] = useState<string>(new Date().getMonth().toString());
  const [yearFilter] = useState<number>(new Date().getFullYear());
  // Estado del envío del email de factura por edificio (se muestra en la fila).
  const emailStatusById = useFacturaEmailStatus();
  const navigate = useNavigate();

  const { data: gestionItems, isLoading } = useQuery({
    queryKey: GESTION_QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gestion")
        .select("*, pagos(*)")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return (data as unknown) as GestionItem[];
    },
  });

  const months = [
    { value: "all", label: "Todos los meses" },
    { value: "0", label: "Enero" },
    { value: "1", label: "Febrero" },
    { value: "2", label: "Marzo" },
    { value: "3", label: "Abril" },
    { value: "4", label: "Mayo" },
    { value: "5", label: "Junio" },
    { value: "6", label: "Julio" },
    { value: "7", label: "Agosto" },
    { value: "8", label: "Septiembre" },
    { value: "9", label: "Octubre" },
    { value: "10", label: "Noviembre" },
    { value: "11", label: "Diciembre" },
  ];

  const displayRows = useMemo(() => {
    if (!gestionItems) return [];

    return gestionItems
      .map(item => {
        const { pago, estadoDisplay } = getRelevantPago(item, monthFilter, yearFilter);
        return { item, pago, estadoDisplay };
      })
      .filter(({ item, pago, estadoDisplay }) => {
        if (monthFilter !== "all" && !pago) return false;

        if (statusFilter !== "all") {
          if (statusFilter === "Mes pagado" && estadoDisplay !== "Mes pagado" && estadoDisplay !== "Al día") return false;
          if (statusFilter === "En fecha/No pagado" && estadoDisplay !== "En fecha/No pagado") return false;
          if (statusFilter === "No en fecha" && estadoDisplay !== "No en fecha") return false;
          if (statusFilter === "Factura no Emitida" && estadoDisplay !== "Factura no Emitida") return false;
          if (statusFilter === "Factura Emitida" && estadoDisplay !== "Factura Emitida") return false;
        }

        const searchLower = searchTerm.toLowerCase();
        return (
          (item.communityname || "").toLowerCase().includes(searchLower) ||
          (item.adminname || "").toLowerCase().includes(searchLower) ||
          (item.buildingaddress || "").toLowerCase().includes(searchLower)
        );
      });
  }, [gestionItems, monthFilter, yearFilter, statusFilter, searchTerm]);

  const totalEdificios = displayRows.length;
  const mesPagado = displayRows.filter(r => r.estadoDisplay === "Mes pagado").length;
  const enFecha = displayRows.filter(r => r.estadoDisplay === "En fecha/No pagado").length;
  const noEnFecha = displayRows.filter(r => r.estadoDisplay === "No en fecha").length;
  const facturaNoEmitida = displayRows.filter(r => r.estadoDisplay === "Factura no Emitida").length;
  const facturaEmitida = displayRows.filter(r => r.estadoDisplay === "Factura Emitida").length;

  return (
    <PageShell
      title="Gestión de pagos"
      description="Administra los pagos de renta y el estado de los edificios instalados"
      actions={
        <Button onClick={() => navigate("/admin/gestion/nuevo")} className="gap-2">
          <PlusIcon className="h-4 w-4" />
          Registrar edificio
        </Button>
      }
    >

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard title="Total Edificios" value={totalEdificios.toString()} description="En gestión" icon={Building2} iconColor="text-primary" iconBg="bg-accent" />
          <StatCard title="Mes Pagado" value={mesPagado.toString()} description="Este período" icon={CheckCircle} iconColor="text-success" iconBg="bg-success/10" />
          <StatCard title="En Fecha/No Pagado" value={enFecha.toString()} description="Por cobrar" icon={Users} iconColor="text-destructive" iconBg="bg-destructive/10" />
          <StatCard title="No en Fecha" value={noEnFecha.toString()} description="Aún no vencen" icon={TrendingUp} iconColor="text-info" iconBg="bg-accent" />
          <StatCard title="Factura no Emitida" value={facturaNoEmitida.toString()} description="Pendiente emisión" icon={FileText} iconColor="text-warning" iconBg="bg-warning/10" />
          <StatCard title="Factura Emitida" value={facturaEmitida.toString()} description="Esperando pago" icon={Send} iconColor="text-primary" iconBg="bg-accent" />
        </div>

        {/* Filters Card */}
        <Card className="border border-border shadow-sm bg-card rounded-xl overflow-hidden">
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="flex-1 relative">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por comunidad, administrador o dirección..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 h-10 border-border bg-muted/50 text-sm focus:ring-1 focus:ring-ring"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Select value={monthFilter} onValueChange={setMonthFilter}>
                  <SelectTrigger className="w-full sm:w-[180px] h-10 border-border bg-card text-xs font-semibold">
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" />
                      <SelectValue placeholder="Filtrar por mes" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((month) => (
                      <SelectItem key={month.value} value={month.value} className="text-xs">
                        {month.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-[200px] h-10 border-border bg-card text-xs font-semibold">
                    <div className="flex items-center gap-2">
                      <FilterIcon className="h-3.5 w-3.5 text-muted-foreground" />
                      <SelectValue placeholder="Filtrar por estado" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="text-xs">Todos los estados</SelectItem>
                    <SelectItem value="Mes pagado" className="text-xs">Mes pagado</SelectItem>
                    <SelectItem value="En fecha/No pagado" className="text-xs">En fecha/No pagado</SelectItem>
                    <SelectItem value="No en fecha" className="text-xs">No en fecha</SelectItem>
                    <SelectItem value="Factura no Emitida" className="text-xs">Factura no Emitida</SelectItem>
                    <SelectItem value="Factura Emitida" className="text-xs">Factura Emitida</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Table Card */}
        <Card className="border border-border shadow-sm bg-card rounded-xl overflow-hidden">
          <CardHeader className="border-b border-border p-5">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-muted/50 rounded-md border border-border">
                <Building2 className="h-4 w-4 text-primary" strokeWidth={1.75} />
              </div>
              <CardTitle className="text-base font-semibold text-foreground">
                Lista de Edificios ({displayRows.length})
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50 border-b border-border hover:bg-muted/50">
                    <TableHead className="text-xs font-medium text-muted-foreground py-4 pl-6">Comunidad</TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground py-4">Administrador</TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground py-4 hidden md:table-cell">Dirección</TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground py-4 hidden lg:table-cell">Renting</TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground py-4 hidden lg:table-cell">Fecha Pago</TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground py-4 hidden lg:table-cell">Mes</TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground py-4 hidden lg:table-cell">Método</TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground py-4 text-center">Estado</TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground py-4 text-right pr-6">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={9} className="h-32 text-center">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
                          <span className="text-xs font-medium text-muted-foreground">Cargando...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : displayRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="h-48 text-center">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <Building2 className="h-8 w-8 text-muted-foreground/40" />
                          <p className="text-xs font-medium text-muted-foreground">No se encontraron edificios</p>
                          <p className="text-xs text-muted-foreground">Intenta ajustar los filtros de búsqueda</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    displayRows.map(({ item, pago, estadoDisplay }) => (
                      <TableRow
                        key={item.id}
                        className="group border-b border-border hover:bg-muted/50 transition-colors"
                      >
                        <TableCell className="py-4 pl-6">
                          <p className="text-sm font-semibold text-foreground">{item.communityname || "N/A"}</p>
                        </TableCell>
                        <TableCell className="py-4">
                          <p className="text-xs font-medium text-muted-foreground">{item.adminname || "N/A"}</p>
                        </TableCell>
                        <TableCell className="py-4 hidden md:table-cell">
                          <p className="text-xs text-muted-foreground truncate max-w-[200px]">{item.buildingaddress || "N/A"}</p>
                        </TableCell>
                        <TableCell className="py-4 hidden lg:table-cell">
                          <p className="text-xs font-semibold text-foreground">
                            {formatMonto(item, item.monto_renting)}
                          </p>
                        </TableCell>
                        <TableCell className="py-4 hidden lg:table-cell">
                          <p className="text-xs text-muted-foreground">
                            {pago ? formatPaymentDate(pago.fecha_pago) : "—"}
                          </p>
                        </TableCell>
                        <TableCell className="py-4 hidden lg:table-cell">
                          <p className="text-xs text-muted-foreground">
                            {pago ? `Mes ${pago.mes}` : "—"}
                          </p>
                        </TableCell>
                        <TableCell className="py-4 hidden lg:table-cell">
                          <Badge variant="outline" className="text-xs font-medium">
                            {item.metodo_cobro || "Inmediato"}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-4 text-center">
                          <EstadoPagoBadge estado={estadoDisplay} />
                          {emailStatusById[item.id] && (
                            <div className="mt-1.5 flex items-center justify-center">
                              {emailStatusById[item.id] === "sending" && (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                                  <Loader2 className="h-3 w-3 animate-spin" /> Enviando email…
                                </span>
                              )}
                              {emailStatusById[item.id] === "sent" && (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                                  <CheckCircle className="h-3 w-3" /> Email enviado
                                </span>
                              )}
                              {emailStatusById[item.id] === "error" && (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-destructive">
                                  <XCircle className="h-3 w-3" /> Email no enviado
                                </span>
                              )}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="py-4 text-right pr-6">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/admin/gestion/${item.id}/editar`)}
                              className="h-8 w-8 p-0 text-muted-foreground hover:text-primary hover:bg-accent rounded-md"
                              aria-label="Editar edificio"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>

                            {/* Emitir Factura button - only for "Factura no Emitida" state */}
                            {estadoDisplay === "Factura no Emitida" && pago && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => navigate(`/admin/gestion/${item.id}/pagos/${pago.mes}/emitir-factura`)}
                                className="h-8 px-3 text-xs font-medium rounded-md border-warning text-warning hover:bg-warning/10 transition-all"
                              >
                                <FileText className="h-3.5 w-3.5 mr-1" />
                                Emitir
                              </Button>
                            )}

                            {/* Confirmar button - for "En fecha/No pagado" and "Factura Emitida" */}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => pago && navigate(`/admin/gestion/${item.id}/pagos/${pago.mes}/confirmar`)}
                              disabled={!pago || (estadoDisplay !== "En fecha/No pagado" && estadoDisplay !== "Factura Emitida")}
                              className={cn(
                                "h-8 px-3 text-xs font-medium rounded-md transition-all",
                                (estadoDisplay === "En fecha/No pagado" || estadoDisplay === "Factura Emitida")
                                  ? "border-success text-success hover:bg-success/10"
                                  : "border-border text-muted-foreground cursor-not-allowed"
                              )}
                            >
                              <CheckCircle className="h-3.5 w-3.5 mr-1" />
                              Confirmar
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
    </PageShell>
  );
};

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: typeof Building2;
  iconColor: string;
  iconBg: string;
}

const StatCard = ({ title, value, description, icon: Icon, iconColor, iconBg }: StatCardProps) => (
  <Card className="rounded-xl">
    <CardContent className="p-5">
      <div className={cn("mb-4 flex h-9 w-9 items-center justify-center rounded-full", iconBg)}>
        <Icon className={cn("h-[18px] w-[18px]", iconColor)} strokeWidth={1.75} />
      </div>
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className="mt-1 text-2xl font-semibold leading-tight tracking-tight tabular-nums text-foreground">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </CardContent>
  </Card>
);

export default GestionEdificios;
