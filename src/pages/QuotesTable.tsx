
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { CheckCircle, ChevronRight, Loader2, Building2, Download } from "lucide-react";

import { Quote } from "@/utils/quoteStorage";

import PageShell from "@/components/layout/PageShell";
import SearchAndFilter from "@/components/SearchAndFilter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { descargarPresupuesto } from "@/features/presupuestos/quote";

const QuotesTable = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [filteredQuotes, setFilteredQuotes] = useState<Quote[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchQuotes = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("presupuestos")
        .select("*, prospectos(*)")
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (data) {
        const processedQuotes: Quote[] = data.map(item => {
          const prospecto = item.prospectos as any;
          let additional_at: Array<{ name: string; email: string }> = [];
          if (prospecto?.additional_at) {
            try {
              if (typeof prospecto.additional_at === 'string') additional_at = JSON.parse(prospecto.additional_at);
              else if (Array.isArray(prospecto.additional_at)) additional_at = prospecto.additional_at;
            } catch (e) { additional_at = []; }
          }

          return {
            id: prospecto?.id || item.id,
            presupuesto_id: item.id,
            adminname: prospecto?.adminname || '',
            adminemail: prospecto?.adminemail || '',
            managementcompany: prospecto?.managementcompany,
            communityname: prospecto?.communityname || '',
            buildingaddress: prospecto?.buildingaddress,
            comuna: prospecto?.comuna,
            region: prospecto?.region,
            buildingtype: prospecto?.buildingtype || '',
            units: prospecto?.units || 0,
            vendedor: prospecto?.vendedor,
            vendedor_id: prospecto?.vendedor_id,
            estado_contacto: prospecto?.estado_contacto,
            nombre_portero: prospecto?.nombre_portero,
            notas: prospecto?.notas,
            additional_at,
            datos_presupuesto: item.datos_presupuesto,
            doc_presupuesto: item.doc_presupuesto || undefined,
            estado: item.estado as "Enviado" | "Aceptado",
            fecha_aprobacion: item.fecha_aprobacion,
            created_at: item.created_at,
            status: item.estado as "Enviado" | "Aceptado",
          };
        });

        setQuotes(processedQuotes);
        setFilteredQuotes(processedQuotes);
      }
    } catch (error) {
      console.error("Error fetching quotes:", error);
      toast({ title: "Error", description: "Error al cargar los presupuestos.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchQuotes(); }, []);

  const handleSearch = (query: string) => {
    if (!query.trim()) { setFilteredQuotes(quotes); return; }
    const filtered = quotes.filter(q =>
      q.communityname.toLowerCase().includes(query.toLowerCase()) ||
      q.adminname.toLowerCase().includes(query.toLowerCase()) ||
      (q.buildingaddress && q.buildingaddress.toLowerCase().includes(query.toLowerCase())) ||
      (q.vendedor && q.vendedor.toLowerCase().includes(query.toLowerCase()))
    );
    setFilteredQuotes(filtered);
  };

  const handleFilter = (filters: any) => {
    let filtered = quotes;
    if (filters.buildingtype) filtered = filtered.filter(q => q.buildingtype === filters.buildingtype);
    if (filters.vendedor) filtered = filtered.filter(q => q.vendedor === filters.vendedor);
    if (filters.status) filtered = filtered.filter(q => q.status === filters.status);
    setFilteredQuotes(filtered);
  };

  const handleAcceptQuote = (quote: Quote) => navigate(`/admin/quotes/${quote.presupuesto_id}/aceptar`);
  const handleViewQuote = (quote: Quote) => navigate(`/admin/quotes/${quote.presupuesto_id}`);

  const formatDate = (dateString?: string | null): string => {
    if (!dateString) return "n/a";
    try { return format(new Date(dateString), "dd MMM"); } catch { return "n/a"; }
  };

  const getStatusBadgeColor = (status: string) => {
    if (status === "Aceptado") return "bg-success/10 text-success border border-success/20 font-semibold";
    return "bg-accent text-primary border border-primary/20 font-semibold";
  };

  const uniqueVendors = [...new Set(quotes.filter(q => q.vendedor).map(q => q.vendedor))];

  const filterOptions = [
    { label: "Tipo", key: "buildingtype", options: [{ value: "Edificio", label: "Edificio" }, { value: "Condominio", label: "Condominio" }, { value: "Casa", label: "Casa" }] },
    { label: "Estado", key: "status", options: [{ value: "Enviado", label: "Enviado" }, { value: "Aceptado", label: "Aceptado" }] },
    { label: "Vendedor", key: "vendedor", options: uniqueVendors.map(v => ({ value: v!, label: v! })) }
  ];

  return (
    <PageShell title="Presupuestos enviados" description="Supervisa y gestiona las propuestas activas">
          <SearchAndFilter onSearch={handleSearch} onFilter={handleFilter} filterOptions={filterOptions} searchPlaceholder="Buscar comunidad, dirección o administrador..." />

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-card rounded-2xl border border-dashed border-border">
              <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
              <p className="text-base font-semibold text-muted-foreground">Sincronizando CRM...</p>
            </div>
          ) : filteredQuotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-card rounded-2xl border border-dashed border-border">
              <div className="p-4 bg-muted/50 rounded-full mb-4"><Building2 className="h-8 w-8 text-muted-foreground" /></div>
              <h3 className="text-lg font-semibold text-foreground">No se encontraron registros</h3>
            </div>
          ) : (
            <Card className="border-border shadow-sm overflow-hidden rounded-xl">
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-muted/50 border-b border-border">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground">Comunidad</TableHead>
                      <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground">Dirección</TableHead>
                      <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground">Administrador</TableHead>
                      <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground">Vendedor</TableHead>
                      <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground">Estado</TableHead>
                      <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground">Fecha</TableHead>
                      <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredQuotes.map((quote) => (
                      <TableRow
                        key={quote.presupuesto_id || quote.id}
                        tabIndex={0}
                        onClick={() => handleViewQuote(quote)}
                        onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && handleViewQuote(quote)}
                        className="border-b border-border hover:bg-muted/50 transition-colors group cursor-pointer focus-visible:bg-muted/50 focus-visible:outline-none"
                      >
                        <TableCell className="px-6 py-4"><span className="text-sm font-semibold text-foreground tracking-tight">{quote.communityname}</span></TableCell>
                        <TableCell className="px-6 py-4"><span className="text-xs text-muted-foreground font-medium">{quote.buildingaddress || "No registrada"}</span></TableCell>
                        <TableCell className="px-6 py-4"><span className="text-sm font-semibold text-foreground">{quote.adminname}</span></TableCell>
                        <TableCell className="px-6 py-4"><span className="text-xs text-muted-foreground font-medium">{quote.vendedor || "Sin asignar"}</span></TableCell>
                        <TableCell className="px-6 py-4">
                          <Badge className={cn("px-2.5 py-1 rounded-full text-xs font-medium shadow-none", getStatusBadgeColor(quote.status))}>{quote.status}</Badge>
                        </TableCell>
                        <TableCell className="px-6 py-4"><span className="text-xs text-muted-foreground font-medium">{formatDate(quote.created_at)}</span></TableCell>
                        <TableCell className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                            {quote.doc_presupuesto ? (
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-warning hover:bg-warning/10 rounded-md" title="Descargar presupuesto cargado" aria-label="Descargar presupuesto cargado" onClick={() => descargarPresupuesto(quote)}>
                                <Download className="h-3.5 w-3.5" />
                              </Button>
                            ) : quote.datos_presupuesto ? (
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-warning hover:bg-warning/10 rounded-md" title="Descargar PDF presupuesto" aria-label="Descargar PDF del presupuesto" onClick={() => descargarPresupuesto(quote)}>
                                <Download className="h-3.5 w-3.5" />
                              </Button>
                            ) : (
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground cursor-not-allowed opacity-50 rounded-md" title="Sin datos de presupuesto" disabled>
                                <Download className="h-3.5 w-3.5" />
                              </Button>
                            )}
                            {quote.status === "Enviado" && (
                              <Button size="sm" className="h-8 px-3 bg-success hover:bg-success/90 text-white font-medium text-xs gap-2 rounded-md transition-all active:scale-[0.98]" onClick={() => handleAcceptQuote(quote)}>
                                <span>Aceptar</span><CheckCircle className="h-3 w-3" strokeWidth={1.75} />
                              </Button>
                            )}
                            {quote.status === "Aceptado" && (
                              <div className="h-8 w-8 flex items-center justify-center text-success"><CheckCircle className="h-4 w-4" /></div>
                            )}
                            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-colors group-hover:text-foreground" aria-hidden />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
    </PageShell>
  );
};

export default QuotesTable;
