
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Loader2, Building2, Pencil, Download, Zap } from "lucide-react";


import SearchAndFilter from "@/components/SearchAndFilter";
import { ORIGEN_CARGA_DIRECTA } from "@/features/contratos/hooks/useCargaDirecta";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import PageShell from "@/components/layout/PageShell";
import { generateContratoPDF } from "@/utils/contractPdfGenerator";

interface ContratoRow {
  id: string;
  prospecto_id: string;
  estado_contrato: string;
  estado_equipos: string;
  fecha_instalacion_equipos: string | null;
  fecha_contrato_firmado: string | null;
  created_at: string;
  datos_contrato: any;
  doc_contrato: string | null;
  prospectos: {
    communityname: string;
    adminname: string;
    adminemail: string;
    buildingaddress: string | null;
    vendedor: string | null;
    buildingtype: string;
    units: number;
  };
}

const PresupuestosAceptados = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [contratos, setContratos] = useState<ContratoRow[]>([]);
  const [filteredContratos, setFilteredContratos] = useState<ContratoRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchContratos = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("contratos")
        .select("*, prospectos(communityname, adminname, adminemail, buildingaddress, vendedor, buildingtype, units)")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setContratos((data as any) || []);
      setFilteredContratos((data as any) || []);
    } catch (error) {
      console.error("Error fetching contratos:", error);
      toast({ title: "Error", description: "Error al cargar los contratos.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchContratos(); }, []);

  const handleSearch = (query: string) => {
    if (!query.trim()) { setFilteredContratos(contratos); return; }
    const filtered = contratos.filter(c =>
      c.prospectos?.communityname?.toLowerCase().includes(query.toLowerCase()) ||
      c.prospectos?.adminname?.toLowerCase().includes(query.toLowerCase()) ||
      (c.prospectos?.vendedor && c.prospectos.vendedor.toLowerCase().includes(query.toLowerCase()))
    );
    setFilteredContratos(filtered);
  };

  const handleFilter = (filters: any) => {
    let filtered = contratos;
    if (filters.estado_contrato) filtered = filtered.filter(c => c.estado_contrato === filters.estado_contrato);
    if (filters.estado_equipos) filtered = filtered.filter(c => c.estado_equipos === filters.estado_equipos);
    setFilteredContratos(filtered);
  };

  const formatDate = (dateString?: string | null): string => {
    if (!dateString) return "n/a";
    try { return format(new Date(dateString), "dd MMM"); } catch { return "n/a"; }
  };

  const getContratoBadgeColor = (estado: string) => {
    if (estado === "Contrato firmado") return "bg-success/10 text-success border border-success/20 font-semibold";
    return "bg-muted/50 text-muted-foreground border border-border font-semibold";
  };

  const getEquiposBadgeColor = (estado: string) => {
    if (estado === "Instalacion completada y verificada") return "bg-success/10 text-success border border-success/20 font-semibold";
    if (estado === "En espera de instalacion") return "bg-accent text-primary border border-primary/20 font-semibold";
    return "bg-muted/50 text-muted-foreground border border-border font-semibold";
  };

  const filterOptions = [
    { label: "Estado Contrato", key: "estado_contrato", options: [{ value: "Contrato no firmado", label: "No firmado" }, { value: "Contrato firmado", label: "Firmado" }] },
    { label: "Estado Equipos", key: "estado_equipos", options: [{ value: "Equipos sin instalar", label: "Sin instalar" }, { value: "En espera de instalacion", label: "En espera" }, { value: "Instalacion completada y verificada", label: "Completada" }] },
  ];

  return (
    <PageShell
      title="Gestión de contratos"
      description="Administra los contratos e instalaciones"
      actions={
        <Button onClick={() => navigate("/admin/accepted-quotes/carga-directa")} className="gap-2">
          <Zap className="h-4 w-4" aria-hidden="true" />
          Carga directa
        </Button>
      }
    >
            <SearchAndFilter onSearch={handleSearch} onFilter={handleFilter} filterOptions={filterOptions} searchPlaceholder="Buscar comunidad, administrador..." />

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 bg-card rounded-2xl border border-dashed border-border">
                <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
                <p className="text-base font-semibold text-muted-foreground">Cargando contratos...</p>
              </div>
            ) : filteredContratos.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-card rounded-2xl border border-dashed border-border">
                <div className="p-4 bg-muted/50 rounded-full mb-4"><Building2 className="h-8 w-8 text-muted-foreground" /></div>
                <h3 className="text-lg font-semibold text-foreground">No hay contratos</h3>
                <p className="text-sm text-muted-foreground mt-1">Los contratos aparecerán cuando se acepten presupuestos</p>
              </div>
            ) : (
              <Card className="border-border shadow-sm overflow-hidden rounded-xl">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader className="bg-muted/50 border-b border-border">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground">Comunidad</TableHead>
                        <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground">Administrador</TableHead>
                        <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground">Vendedor</TableHead>
                        <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground">Estado Contrato</TableHead>
                        <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground">Estado Equipos</TableHead>
                        <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground">Fecha Contrato</TableHead>
                        <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground">Fecha Instalación</TableHead>
                        <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredContratos.map((contrato) => (
                        <TableRow key={contrato.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                          <TableCell className="px-6 py-4"><span className="text-sm font-semibold text-foreground">{contrato.prospectos?.communityname}</span></TableCell>
                          <TableCell className="px-6 py-4"><span className="text-sm font-semibold text-foreground">{contrato.prospectos?.adminname}</span></TableCell>
                          <TableCell className="px-6 py-4"><span className="text-xs text-muted-foreground font-medium">{contrato.prospectos?.vendedor || "N/A"}</span></TableCell>
                          <TableCell className="px-6 py-4">
                            <Badge className={cn("px-2.5 py-1 rounded-full text-xs shadow-none font-medium", getContratoBadgeColor(contrato.estado_contrato))}>{contrato.estado_contrato}</Badge>
                          </TableCell>
                          <TableCell className="px-6 py-4">
                            <Badge className={cn("px-2.5 py-1 rounded-full text-xs shadow-none font-medium", getEquiposBadgeColor(contrato.estado_equipos))}>{contrato.estado_equipos}</Badge>
                          </TableCell>
                          <TableCell className="px-6 py-4"><span className="text-xs text-muted-foreground font-medium">{formatDate(contrato.fecha_contrato_firmado)}</span></TableCell>
                          <TableCell className="px-6 py-4"><span className="text-xs text-muted-foreground font-medium">{formatDate(contrato.fecha_instalacion_equipos)}</span></TableCell>
                          <TableCell className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              {/* Carga directa sin archivo: no hay datos legales para armar el contrato de plantilla */}
                              {(contrato.doc_contrato || (contrato.datos_contrato && contrato.datos_contrato.origen !== ORIGEN_CARGA_DIRECTA)) && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-muted-foreground hover:text-warning hover:bg-warning/10 rounded-md"
                                  title="Descargar PDF contrato"
                                  onClick={() => {
                                    if (contrato.doc_contrato) {
                                      // Download the manually uploaded contract
                                      const a = document.createElement("a");
                                      a.href = contrato.doc_contrato;
                                      a.target = "_blank";
                                      a.download = `contrato_${contrato.prospectos?.communityname}.pdf`;
                                      a.click();
                                    } else {
                                      // Fall back to template generation
                                      const datos = contrato.datos_contrato as any;
                                      const blob = generateContratoPDF({
                                        adminname: contrato.prospectos?.adminname || '',
                                        adminemail: contrato.prospectos?.adminemail || '',
                                        communityname: contrato.prospectos?.communityname || '',
                                        buildingaddress: contrato.prospectos?.buildingaddress,
                                        buildingtype: contrato.prospectos?.buildingtype || '',
                                        units: contrato.prospectos?.units || 0,
                                        vendedor: contrato.prospectos?.vendedor,
                                        monto: null,
                                      }, datos);
                                      const url = URL.createObjectURL(blob);
                                      const a2 = document.createElement("a");
                                      a2.href = url;
                                      a2.download = `contrato_${contrato.prospectos?.communityname}.pdf`;
                                      a2.click();
                                      URL.revokeObjectURL(url);
                                    }
                                  }}
                                >
                                  <Download className="h-3.5 w-3.5" />
                                </Button>
                              )}
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-xs font-semibold gap-1.5 h-8 border-border text-primary hover:bg-accent"
                                onClick={() => navigate(`/admin/accepted-quotes/${contrato.id}/editar`)}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Modificar estados
                              </Button>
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

export default PresupuestosAceptados;
