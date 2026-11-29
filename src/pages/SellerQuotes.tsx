
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { Eye, CheckCircle, Download } from "lucide-react";

import { Quote } from "@/utils/quoteStorage";

import SearchAndFilter from "@/components/SearchAndFilter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import PageShell from "@/components/layout/PageShell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { descargarPresupuesto } from "@/features/presupuestos/quote";

const SellerQuotes = () => {
  const { toast } = useToast();
  const { userProfile } = useAuth();
  const navigate = useNavigate();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [filteredQuotes, setFilteredQuotes] = useState<Quote[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const verPresupuesto = (quote: Quote) => navigate(`/seller/quotes/${quote.presupuesto_id}`);

  const fetchQuotes = async () => {
    if (!userProfile?.id) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("presupuestos")
        .select("*, prospectos!inner(*)")
        .eq("prospectos.vendedor_id", userProfile.id)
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

  useEffect(() => { fetchQuotes(); }, [userProfile?.id]);

  const handleSearch = (query: string) => {
    if (!query.trim()) { setFilteredQuotes(quotes); return; }
    const filtered = quotes.filter(q =>
      q.communityname.toLowerCase().includes(query.toLowerCase()) ||
      q.adminname.toLowerCase().includes(query.toLowerCase()) ||
      (q.buildingaddress && q.buildingaddress.toLowerCase().includes(query.toLowerCase()))
    );
    setFilteredQuotes(filtered);
  };

  const handleFilter = (filters: any) => {
    let filtered = quotes;
    if (filters.buildingtype) filtered = filtered.filter(q => q.buildingtype === filters.buildingtype);
    if (filters.status) filtered = filtered.filter(q => q.status === filters.status);
    setFilteredQuotes(filtered);
  };

  const formatDate = (dateString?: string | null): string => {
    if (!dateString) return "n/a";
    try { return format(new Date(dateString), "dd/MM/yyyy"); } catch { return "n/a"; }
  };

  const formatCurrency = (amount: number | null | undefined): string => {
    if (!amount) return "N/A";
    return amount.toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });
  };

  const filterOptions = [
    { label: "Tipo", key: "buildingtype", options: [{ value: "Edificio", label: "Edificio" }, { value: "Condominio", label: "Condominio" }, { value: "Casa", label: "Casa" }] },
    { label: "Estado", key: "status", options: [{ value: "Enviado", label: "Enviado" }, { value: "Aceptado", label: "Aceptado" }] }
  ];

  return (
    <PageShell
      title="Presupuestos enviados"
      description={<>Gestiona tus presupuestos enviados{userProfile?.nombre && <span className="text-foreground"> · Vendedor: {userProfile.nombre}</span>}</>}
    >
            <SearchAndFilter onSearch={handleSearch} onFilter={handleFilter} filterOptions={filterOptions} searchPlaceholder="Buscar por comunidad, administrador, dirección..." />

            {isLoading ? (
              <Card><CardHeader><CardTitle>Cargando...</CardTitle></CardHeader></Card>
            ) : filteredQuotes.length === 0 ? (
              <Card><CardHeader><CardTitle>No hay presupuestos enviados</CardTitle><CardDescription>Los presupuestos aparecerán aquí.</CardDescription></CardHeader></Card>
            ) : (
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Edificio</TableHead>
                        <TableHead>Administrador</TableHead>
                        <TableHead>Monto</TableHead>
                        <TableHead>Unidades</TableHead>
                        <TableHead>Fecha</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredQuotes.map((quote) => (
                        <TableRow
                          key={quote.presupuesto_id || quote.id}
                          tabIndex={0}
                          onClick={() => verPresupuesto(quote)}
                          onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && verPresupuesto(quote)}
                          className="cursor-pointer focus-visible:bg-muted/50 focus-visible:outline-none"
                        >
                          <TableCell className="font-medium">{quote.communityname}</TableCell>
                          <TableCell>{quote.adminname}</TableCell>
                          <TableCell>{quote.datos_presupuesto ? 'Cotizado' : 'Pendiente'}</TableCell>
                          <TableCell>{quote.units}</TableCell>
                          <TableCell>{formatDate(quote.created_at)}</TableCell>
                          <TableCell>
                            <Badge variant={quote.status === "Aceptado" ? "default" : "secondary"}>
                              {quote.status === "Aceptado" && <CheckCircle className="mr-1 h-3 w-3" />}
                              {quote.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                              <Button variant="outline" size="sm" onClick={() => verPresupuesto(quote)}>
                                <Eye className="mr-1 h-4 w-4" /> Ver
                              </Button>
                              {quote.doc_presupuesto ? (
                                <Button variant="outline" size="sm" title="Descargar presupuesto cargado" onClick={() => descargarPresupuesto(quote)}>
                                  <Download className="mr-1 h-4 w-4" /> PDF
                                </Button>
                              ) : quote.datos_presupuesto && (
                                <Button variant="outline" size="sm" title="Descargar PDF" onClick={() => descargarPresupuesto(quote)}>
                                  <Download className="mr-1 h-4 w-4" /> PDF
                                </Button>
                              )}
                              {quote.status === "Enviado" && (
                                <Button variant="default" size="sm" onClick={() => navigate(`/seller/quotes/${quote.presupuesto_id}/aceptar`)}>
                                  <CheckCircle className="mr-1 h-4 w-4" /> Aceptar
                                </Button>
                              )}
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

export default SellerQuotes;
