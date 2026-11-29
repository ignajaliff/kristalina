import { useState, useRef, memo } from "react";
import { generatePresupuestoPDF } from "@/utils/pdfGenerator";
import { generateContratoPDF } from "@/utils/contractPdfGenerator";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import PageShell from "@/components/layout/PageShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Building2, ArrowLeft, MapPin, Users, DollarSign, Mail,
  FileText, Calendar, BarChart3, TrendingUp, CheckCircle, Download,
  ChevronDown, ChevronUp, Upload, ClipboardList, Loader2, PlusIcon, Activity, Pencil, Eye
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useEdificio } from "@/features/edificios/hooks/useEdificio";
import { buildReportePDFBlob } from "@/features/edificios/reportes/reportePdf";
import { parseContactos, type ContactoAuto } from "@/features/edificios/reportes/reporteEmail";
import { useReporteEmailStatus } from "@/features/edificios/reportes/emailStatusStore";
import { EMPTY_ACTIVIDAD, type ActividadRow, type PagoRecord } from "@/features/edificios/types";

const TIME_OPTIONS = [
  "00.00 AM", "01.00 AM", "02.00 AM", "03.00 AM", "04.00 AM", "05.00 AM",
  "06.00 AM", "07.00 AM", "08.00 AM", "09.00 AM", "10.00 AM", "11.00 AM",
  "12.00 PM", "01.00 PM", "02.00 PM", "03.00 PM", "04.00 PM", "05.00 PM",
  "06.00 PM", "07.00 PM", "08.00 PM", "09.00 PM", "10.00 PM", "11.00 PM",
];

const parseTimeRange = (value: string): [string, string] => {
  if (!value) return ["", ""];
  if (value.includes(" - ")) {
    const parts = value.split(" - ");
    return [parts[0]?.trim() || "", parts[1]?.trim() || ""];
  }
  // Handle partial value (only from selected)
  const trimmed = value.trim();
  if (TIME_OPTIONS.includes(trimmed)) return [trimmed, ""];
  return ["", ""];
};

// Usa <select> NATIVOS (no Radix) a propósito: la tabla tiene decenas de estos
// y los Select de Radix son muy pesados de montar (causaban lag al entrar).
const TIME_SELECT_CLASS =
  "h-8 flex-1 min-w-0 rounded-md border border-border bg-card px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring";

const TimeRangeCell = memo(({ value, onChange }: { value: string; onChange: (val: string) => void }) => {
  const [from, to] = parseTimeRange(value);
  const handleChange = (side: "from" | "to", val: string) => {
    const newFrom = side === "from" ? val : from;
    const newTo = side === "to" ? val : to;
    // Always store with separator so parseTimeRange works
    onChange(`${newFrom || ""} - ${newTo || ""}`);
  };
  return (
    <div className="flex items-center gap-1">
      <select value={from || ""} onChange={e => handleChange("from", e.target.value)} className={TIME_SELECT_CLASS}>
        <option value="" disabled>Inicio</option>
        {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
      </select>
      <span className="text-xs text-muted-foreground shrink-0">-</span>
      <select value={to || ""} onChange={e => handleChange("to", e.target.value)} className={TIME_SELECT_CLASS}>
        <option value="" disabled>Fin</option>
        {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
      </select>
    </div>
  );
});
TimeRangeCell.displayName = "TimeRangeCell";

const EdificioDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();
  const { data: item, isLoading } = useEdificio(id);

  // La pestaña activa vive en la URL (?tab=pagos) para volver a ella desde las subpáginas.
  const tabParam = searchParams.get("tab") ?? "";
  const tab = ["informacion", "pagos", "reportes"].includes(tabParam) ? tabParam : "informacion";

  const formatDate = (dateString: string) => {
    try {
      return format(parseISO(dateString + 'T00:00:00'), "dd 'de' MMMM, yyyy", { locale: es });
    } catch {
      return dateString;
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <Building2 className="h-12 w-12 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">Edificio no encontrado</p>
        <Button variant="outline" onClick={() => navigate('/admin/edificios')}>Volver</Button>
      </div>
    );
  }

  // Cliente reconstruido desde las columnas individuales (el JSON cliente quedó como respaldo).
  const cliente = {
    communityname: item.communityname,
    adminname: item.adminname,
    adminemail: item.adminemail,
    managementcompany: item.managementcompany,
    buildingaddress: item.buildingaddress,
    comuna: item.comuna,
    region: item.region,
    buildingtype: item.buildingtype,
    units: item.units,
    nombre_portero: item.nombre_portero,
    notas: item.notas,
    additional_at: item.additional_at,
    vendedor: (item as any).user_roles?.nombre ?? null,
  } as any;

  return (
    <PageShell
      leading={
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/admin/edificios')}
          className="h-9 w-9 shrink-0 text-muted-foreground"
          aria-label="Volver a edificios"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
      }
      title={cliente.communityname || 'Sin nombre'}
      description={
        <span className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {cliente.buildingaddress || 'Sin dirección'}
        </span>
      }
      actions={
        <Badge className={cn(
          "font-medium text-xs",
          item.estadopago === 'Mes pagado'
            ? "bg-success/10 text-success border-success/20 hover:bg-success/10"
            : item.estadopago === 'En fecha/No pagado'
              ? "bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/10"
              : "bg-muted text-muted-foreground border-border hover:bg-muted"
        )}>
          {item.estadopago}
        </Badge>
      }
    >

        {/* Tabs - 3 tabs now */}
        <Tabs value={tab} onValueChange={(v) => setSearchParams(v === "informacion" ? {} : { tab: v }, { replace: true })} className="space-y-6">
          <TabsList className="h-10 rounded-lg">
            <TabsTrigger value="informacion" className="px-4 data-[state=active]:text-primary">
              Información
            </TabsTrigger>
            <TabsTrigger value="pagos" className="px-4 data-[state=active]:text-primary">
              Historial de Pagos
            </TabsTrigger>
            <TabsTrigger value="reportes" className="px-4 data-[state=active]:text-primary">
              Reportes
            </TabsTrigger>
          </TabsList>

          {/* Info Tab */}
          <TabsContent value="informacion" className="space-y-6">
            <ClienteInfoCard item={item} />
            <ContactoAutomatizacionesCard item={item} />
            <PresupuestoContratoCard item={item} cliente={cliente} formatDate={formatDate} />
          </TabsContent>

          {/* Historial de Pagos Tab */}
          <TabsContent value="pagos" className="space-y-6">
            <HistorialPagosTab item={item} formatDate={formatDate} />
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reportes" className="space-y-6">
            <ReportesTab item={item} formatDate={formatDate} />
          </TabsContent>
        </Tabs>
    </PageShell>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// Historial de Pagos Tab
// ═══════════════════════════════════════════════════════════════════════
const HistorialPagosTab = ({ item, formatDate }: { item: any; formatDate: (d: string) => string }) => {
  const navigate = useNavigate();
  const [showUpcoming, setShowUpcoming] = useState(false);

  // El detalle del pago y la edición de su estado viven en una página propia.
  const openDetalle = (p: PagoRecord) => navigate(`/admin/edificios/${item.id}/pagos/${p.mes}`);
  const openEditEstado = openDetalle;

  const pagosJson: PagoRecord[] = Array.isArray(item.pagos)
    ? [...item.pagos].sort((a: PagoRecord, b: PagoRecord) => a.mes - b.mes)
    : [];
  const montoRenting = item.monto_renting || 0;
  const metodoCobro = item.metodo_cobro || "Inmediato";
  const pagadosList = pagosJson.filter(p => p.pagado);
  const pendientesList = pagosJson.filter(p => !p.pagado);
  const proximoPago = pendientesList[0];

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <ReportCard title="Renting Mensual" value={(() => {
          if (!montoRenting) return "N/A";
          const moneda = (item.data_presupuesto as any)?.datos_presupuesto?.moneda;
          if (moneda === "UF") return `${Number(montoRenting).toFixed(2)} UF`;
          return `$${Number(montoRenting).toLocaleString()}`;
        })()} icon={DollarSign} iconColor="text-primary" iconBg="bg-accent" />
        <ReportCard title="Estado Actual" value={item.estadopago} icon={CheckCircle} iconColor="text-success" iconBg="bg-success/10" />
        <ReportCard title="Meses Pagados" value={`${pagadosList.length} / ${pagosJson.length}`} icon={Calendar} iconColor="text-warning" iconBg="bg-warning/10" />
        <ReportCard title="Próximo Pago" value={proximoPago ? formatDate(proximoPago.fecha_pago) : "N/A"} icon={TrendingUp} iconColor="text-primary" iconBg="bg-accent" />
        <ReportCard title="Método de Cobro" value={metodoCobro} icon={FileText} iconColor="text-primary" iconBg="bg-accent" />
      </div>

      {/* Payment history table */}
      <Card className="border border-border shadow-sm rounded-xl bg-card">
        <CardHeader className="border-b border-border p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-muted/50 rounded-md border border-border">
                <BarChart3 className="h-4 w-4 text-primary" strokeWidth={1.75} />
              </div>
              <CardTitle className="text-base font-semibold text-foreground">Historial de Pagos</CardTitle>
            </div>
            <Button
              size="sm"
              onClick={() => navigate(`/admin/edificios/${item.id}/pagos/factura`)}
              className="h-8 px-4 bg-primary hover:bg-primary/90 text-white text-xs font-semibold rounded-lg gap-1.5"
            >
              <Upload className="h-3.5 w-3.5" />
              Cargar Factura
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="text-xs font-medium text-muted-foreground">Mes</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground">Fecha Pago</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground">Monto</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground">Estado</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground">Factura</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagosJson.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-xs text-muted-foreground">
                    No hay pagos configurados para este edificio
                  </TableCell>
                </TableRow>
              ) : (
                <>
                  {pagadosList.map((p) => (
                    <TableRow key={p.mes} className="hover:bg-muted/50">
                      <TableCell className="text-xs font-semibold text-foreground">Mes {p.mes}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDate(p.fecha_pago)}</TableCell>
                      <TableCell className="text-xs font-semibold text-foreground">{(() => {
                        const moneda = (item.data_presupuesto as any)?.datos_presupuesto?.moneda;
                        if (moneda === "UF") return `${Number(p.monto).toFixed(2)} UF`;
                        return `$${Number(p.monto).toLocaleString()}`;
                      })()}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Badge className="bg-success/10 text-success border-success/20 hover:bg-success/10 text-xs font-medium">Pagado</Badge>
                          {p.fecha_emision && (
                            <p className="text-xs text-muted-foreground">Emitida: {formatDate(p.fecha_emision)}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {p.factura_url ? (
                          <a href={p.factura_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary font-semibold hover:underline flex items-center gap-1">
                            <FileText className="h-3 w-3" /> Ver factura
                          </a>
                        ) : (
                          <span className="text-xs text-muted-foreground">Sin factura</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => openDetalle(p)} className="h-7 px-2 text-muted-foreground hover:bg-accent hover:text-primary" title="Ver detalles">
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          {p.factura_url && (
                            <a href={p.factura_url} target="_blank" rel="noopener noreferrer">
                              <Button variant="ghost" size="sm" className="h-7 px-2 text-primary hover:bg-accent">
                                <Download className="h-3.5 w-3.5" />
                              </Button>
                            </a>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => openEditEstado(p)} className="h-7 px-2 text-muted-foreground hover:bg-accent hover:text-primary" title="Editar estado">
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}

                  {!showUpcoming && proximoPago && (
                    <TableRow className="bg-warning/10 border-l-2 border-warning">
                      <TableCell className="text-xs font-semibold text-foreground">Mes {proximoPago.mes}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDate(proximoPago.fecha_pago)}</TableCell>
                      <TableCell className="text-xs font-semibold text-foreground">{(() => {
                        const moneda = (item.data_presupuesto as any)?.datos_presupuesto?.moneda;
                        if (moneda === "UF") return `${Number(proximoPago.monto).toFixed(2)} UF`;
                        return `$${Number(proximoPago.monto).toLocaleString()}`;
                      })()}</TableCell>
                      <TableCell>
                        <Badge className="bg-warning/10 text-warning border-warning/30 hover:bg-warning/10 text-xs font-medium">Pendiente</Badge>
                      </TableCell>
                      <TableCell>
                        {proximoPago.factura_url ? (
                          <a href={proximoPago.factura_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary font-semibold hover:underline flex items-center gap-1">
                            <FileText className="h-3 w-3" /> Ver factura
                          </a>
                        ) : (
                          <span className="text-xs text-muted-foreground">Sin factura</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => openDetalle(proximoPago)} className="h-7 px-2 text-muted-foreground hover:bg-accent hover:text-primary" title="Ver detalles">
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => openEditEstado(proximoPago)} className="h-7 px-2 text-muted-foreground hover:bg-accent hover:text-primary gap-1">
                            <Pencil className="h-3.5 w-3.5" />
                            <span className="text-xs">Editar</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}

                  {showUpcoming && pendientesList.map((p) => (
                    <TableRow key={`upcoming-${p.mes}`} className={cn("hover:bg-muted/50", p.mes === proximoPago?.mes && "bg-warning/10")}>
                      <TableCell className="text-xs font-semibold text-muted-foreground">Mes {p.mes}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDate(p.fecha_pago)}</TableCell>
                      <TableCell className="text-xs font-semibold text-muted-foreground">{(() => {
                        const moneda = (item.data_presupuesto as any)?.datos_presupuesto?.moneda;
                        if (moneda === "UF") return `${Number(p.monto).toFixed(2)} UF`;
                        return `$${Number(p.monto).toLocaleString()}`;
                      })()}</TableCell>
                      <TableCell>
                        <Badge className="bg-muted text-muted-foreground border-border hover:bg-muted text-xs font-medium">Pendiente</Badge>
                      </TableCell>
                      <TableCell>
                        {p.factura_url ? (
                          <a href={p.factura_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary font-semibold hover:underline flex items-center gap-1">
                            <FileText className="h-3 w-3" /> Ver factura
                          </a>
                        ) : <span className="text-xs text-muted-foreground">Sin factura</span>}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => openDetalle(p)} className="h-7 px-2 text-muted-foreground hover:bg-accent hover:text-primary" title="Ver detalles">
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => openEditEstado(p)} className="h-7 px-2 text-muted-foreground hover:bg-accent hover:text-primary" title="Editar estado">
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </>
              )}
            </TableBody>
          </Table>
          {pendientesList.length > 1 && (
            <div className="p-4 border-t border-border">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowUpcoming(!showUpcoming)}
                className="w-full text-xs font-semibold text-muted-foreground hover:text-primary hover:bg-accent border-border gap-2"
              >
                {showUpcoming ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                {showUpcoming ? "Ocultar todos los pagos pendientes" : `Ver todos los pagos pendientes (${pendientesList.length - 1} más)`}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// Reportes Tab
// ═══════════════════════════════════════════════════════════════════════
const ReportesTab = ({ item, formatDate }: { item: any; formatDate: (d: string) => string }) => {
  const queryClient = useQueryClient();

  const navigate = useNavigate();

  // Actividad de solución state
  const savedActividad: ActividadRow[] = Array.isArray(item.actividad_solucion) && item.actividad_solucion.length > 0
    ? item.actividad_solucion
    : EMPTY_ACTIVIDAD;
  const [actividad, setActividad] = useState<ActividadRow[]>(savedActividad);
  

  // Torre enfriamiento state
  const hasTorreEnfriamiento = (item.data_presupuesto as any)?.datos_presupuesto?.torre_enfriamiento === true;
  const savedTorre: ActividadRow[] = Array.isArray(item.torre_enfriamiento) && (item.torre_enfriamiento as any[]).length > 0
    ? (item.torre_enfriamiento as ActividadRow[])
    : EMPTY_ACTIVIDAD;
  const [torreEnfriamiento, setTorreEnfriamiento] = useState<ActividadRow[]>(savedTorre);

  // Fetch reportes
  const { data: reportes, isLoading: loadingReportes } = useQuery({
    queryKey: ['reportes', item.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reportes")
        .select("*")
        .eq("gestion_id", item.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Estado del envío de email por reporte (solo para los creados en esta sesión).
  const emailStatusById = useReporteEmailStatus();

  const handleUpdateActividad = (index: number, field: keyof ActividadRow, value: string) => {
    const updated = [...actividad];
    updated[index] = { ...updated[index], [field]: value };
    setActividad(updated);
    // Auto-save
    autoSaveActividad(updated);
  };

  const autoSaveActividadTimeout = useRef<NodeJS.Timeout | null>(null);
  const autoSaveTorreTimeout = useRef<NodeJS.Timeout | null>(null);

  const autoSaveActividad = (data: ActividadRow[]) => {
    if (autoSaveActividadTimeout.current) clearTimeout(autoSaveActividadTimeout.current);
    autoSaveActividadTimeout.current = setTimeout(async () => {
      try {
        await supabase.from("gestion").update({ actividad_solucion: data as any }).eq("id", item.id);
        queryClient.invalidateQueries({ queryKey: ['edificio', item.id] });
      } catch (err) {
        console.error("Auto-save actividad error:", err);
      }
    }, 1000);
  };

  const handleUpdateTorre = (index: number, field: keyof ActividadRow, value: string) => {
    const updated = [...torreEnfriamiento];
    updated[index] = { ...updated[index], [field]: value };
    setTorreEnfriamiento(updated);
    // Auto-save
    autoSaveTorre(updated);
  };

  const autoSaveTorre = (data: ActividadRow[]) => {
    if (autoSaveTorreTimeout.current) clearTimeout(autoSaveTorreTimeout.current);
    autoSaveTorreTimeout.current = setTimeout(async () => {
      try {
        await supabase.from("gestion").update({ torre_enfriamiento: data as any }).eq("id", item.id);
        queryClient.invalidateQueries({ queryKey: ['edificio', item.id] });
      } catch (err) {
        console.error("Auto-save torre error:", err);
      }
    }, 1000);
  };

  const handleDownloadReport = async (reporte: any, index: number) => {
    try {
      const numero = (reportes?.length || 0) - index;
      const datos = (reporte.datos_reporte as any) || {};

      // Reportes nuevos: se descarga el PDF guardado (el mismo que se envió por email).
      if (datos.pdf_url) {
        const resp = await fetch(datos.pdf_url);
        const blob = await resp.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `reporte_${numero}_${item.communityname || 'edificio'}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        return;
      }

      // Reportes viejos (sin pdf_url): se regenera a partir de sus imágenes guardadas.
      const imagenesDelReporte = Array.isArray(datos.imagenes) ? datos.imagenes : [];
      const blob = await buildReportePDFBlob(
        item,
        reporte.datos_reporte,
        imagenesDelReporte,
        numero,
        format(parseISO(reporte.created_at), "dd/MM/yyyy"),
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `reporte_${numero}_${item.communityname || 'edificio'}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error al descargar el reporte:", err);
      toast.error("Hubo un error al generar el PDF del reporte");
    }
  };

  return (
    <div className="space-y-6">
      {/* Reportes Generados CRM */}
      <Card className="border border-border shadow-sm rounded-xl bg-card">
        <CardHeader className="border-b border-border p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-muted/50 rounded-md border border-border">
                <ClipboardList className="h-4 w-4 text-primary" strokeWidth={1.75} />
              </div>
              <CardTitle className="text-base font-semibold text-foreground">Reportes Generados</CardTitle>
            </div>
            <Button
              size="sm"
              onClick={() => navigate(`/admin/edificios/${item.id}/reportes/nuevo`)}
              className="h-8 px-4 bg-primary hover:bg-primary/90 text-white text-xs font-semibold rounded-lg gap-1.5"
            >
              <PlusIcon className="h-3.5 w-3.5" />
              Nuevo Reporte
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="text-xs font-medium text-muted-foreground">#</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground">Fecha</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground">Efectividad</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground">Condición</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground">Correo</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground text-right">Archivo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingReportes ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">Cargando...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : !reportes || reportes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-xs text-muted-foreground">
                    No hay reportes generados
                  </TableCell>
                </TableRow>
              ) : (
                reportes.map((reporte, index) => {
                  const numero = reportes.length - index;
                  const datos = reporte.datos_reporte as any || {};
                  const emailStatus = emailStatusById[reporte.id];
                  return (
                    <TableRow key={reporte.id} className="hover:bg-muted/50">
                      <TableCell className="text-xs font-semibold text-foreground">#{numero}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{format(parseISO(reporte.created_at), "dd/MM/yyyy")}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{datos.efectividad || "N/A"}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{datos.condicion_general || "N/A"}</TableCell>
                      <TableCell>
                        {emailStatus === "sending" && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Enviando...
                          </span>
                        )}
                        {emailStatus === "sent" && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-success">
                            <CheckCircle className="h-3.5 w-3.5" /> Enviado
                          </span>
                        )}
                        {emailStatus === "error" && (
                          <span className="text-xs font-semibold text-destructive">Falló el envío</span>
                        )}
                        {!emailStatus && <span className="text-xs text-muted-foreground/50">—</span>}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDownloadReport(reporte, index)}
                          className="h-7 px-2 text-primary hover:bg-accent"
                        >
                          <Download className="h-3.5 w-3.5 mr-1" />
                          <span className="text-xs">PDF</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Sala de Bombas (previously Actividad de Solución) */}
      <Card className="border border-border shadow-sm rounded-xl bg-card">
        <CardHeader className="border-b border-border p-5">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-muted/50 rounded-md border border-border">
              <Activity className="h-4 w-4 text-primary" strokeWidth={1.75} />
            </div>
            <CardTitle className="text-base font-semibold text-foreground">Sala de Bombas</CardTitle>
            <span className="text-xs text-muted-foreground italic">Guardado automático</span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="text-xs font-medium text-muted-foreground w-[40%]">Item</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground w-[30%]">Horario Activo</TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground w-[30%]">Horario Reposo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {actividad.map((row, i) => (
                <TableRow key={i} className="hover:bg-muted/50">
                  <TableCell className="py-1 px-2">
                    <Input
                      value={row.item}
                      onChange={e => handleUpdateActividad(i, 'item', e.target.value)}
                      placeholder={`Item ${i + 1}`}
                      className="h-8 text-xs border-border"
                    />
                  </TableCell>
                  <TableCell className="py-1 px-2">
                    <TimeRangeCell
                      value={row.horario_activo}
                      onChange={v => handleUpdateActividad(i, 'horario_activo', v)}
                    />
                  </TableCell>
                  <TableCell className="py-1 px-2">
                    <TimeRangeCell
                      value={row.horario_reposo}
                      onChange={v => handleUpdateActividad(i, 'horario_reposo', v)}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Torre Enfriamiento - only if enabled in presupuesto */}
      {hasTorreEnfriamiento && (
        <Card className="border border-border shadow-sm rounded-xl bg-card">
          <CardHeader className="border-b border-border p-5">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-muted/50 rounded-md border border-border">
                <Activity className="h-4 w-4 text-warning" strokeWidth={1.75} />
              </div>
              <CardTitle className="text-base font-semibold text-foreground">Torre Enfriamiento</CardTitle>
              <span className="text-xs text-muted-foreground italic">Guardado automático</span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="text-xs font-medium text-muted-foreground w-[40%]">Item</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground w-[30%]">Horario Activo</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground w-[30%]">Horario Reposo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {torreEnfriamiento.map((row, i) => (
                  <TableRow key={i} className="hover:bg-muted/50">
                    <TableCell className="py-1 px-2">
                      <Input
                        value={row.item}
                        onChange={e => handleUpdateTorre(i, 'item', e.target.value)}
                        placeholder={`Item ${i + 1}`}
                        className="h-8 text-xs border-border"
                      />
                    </TableCell>
                    <TableCell className="py-1 px-2">
                      <TimeRangeCell
                        value={row.horario_activo}
                        onChange={v => handleUpdateTorre(i, 'horario_activo', v)}
                      />
                    </TableCell>
                    <TableCell className="py-1 px-2">
                      <TimeRangeCell
                        value={row.horario_reposo}
                        onChange={v => handleUpdateTorre(i, 'horario_reposo', v)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// Shared components
// ═══════════════════════════════════════════════════════════════════════
// Campo grande y cómodo (label arriba, valor destacado)
const BigField = ({ label, value }: { label: string; value?: string | null }) => (
  <div className="min-w-0">
    <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>
    <p className="text-base font-semibold text-foreground break-words leading-snug">{value || '—'}</p>
  </div>
);

// Campos editables de los datos del cliente (columnas de gestion)
const CLIENTE_FIELDS: { key: string; label: string; type?: string }[] = [
  { key: "communityname", label: "Comunidad" },
  { key: "adminname", label: "Administrador" },
  { key: "adminemail", label: "Email", type: "email" },
  { key: "managementcompany", label: "Empresa Gestora" },
  { key: "buildingtype", label: "Tipo" },
  { key: "units", label: "Unidades", type: "number" },
  { key: "buildingaddress", label: "Dirección" },
  { key: "comuna", label: "Comuna" },
  { key: "region", label: "Región" },
  { key: "nombre_portero", label: "Portero" },
];

const ClienteInfoCard = ({ item }: { item: any }) => {
  const queryClient = useQueryClient();
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const vendedorNombre = item.user_roles?.nombre ?? null;

  const buildForm = () =>
    Object.fromEntries(CLIENTE_FIELDS.map(f => [f.key, item[f.key] ?? ""])) as Record<string, any>;
  const [form, setForm] = useState<Record<string, any>>(buildForm());

  const startEdit = () => { setForm(buildForm()); setEditMode(true); };

  const save = async () => {
    setSaving(true);
    try {
      const { error } = await supabase.from("gestion").update({
        communityname: form.communityname || null,
        adminname: form.adminname || null,
        adminemail: form.adminemail || null,
        managementcompany: form.managementcompany || null,
        buildingtype: form.buildingtype || null,
        units: form.units === "" || form.units == null ? null : Number(form.units),
        buildingaddress: form.buildingaddress || null,
        comuna: form.comuna || null,
        region: form.region || null,
        nombre_portero: form.nombre_portero || null,
        updated_at: new Date().toISOString(),
      }).eq("id", item.id);
      if (error) throw error;
      toast.success("Datos del cliente actualizados");
      queryClient.invalidateQueries({ queryKey: ["edificio", item.id] });
      setEditMode(false);
    } catch (e) {
      console.error(e);
      toast.error("No se pudieron guardar los cambios");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="border border-border shadow-sm rounded-xl bg-card">
      <CardHeader className="border-b border-border p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-muted/50 rounded-md border border-border">
              <Users className="h-4 w-4 text-primary" strokeWidth={1.75} />
            </div>
            <CardTitle className="text-base font-semibold text-foreground">Datos del Cliente</CardTitle>
          </div>
          {editMode ? (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditMode(false)} disabled={saving} className="h-8 text-xs">Cancelar</Button>
              <Button size="sm" onClick={save} disabled={saving} className="h-8 text-xs bg-primary hover:bg-primary/90">
                {saving ? "Guardando..." : "Guardar"}
              </Button>
            </div>
          ) : (
            <Button variant="outline" size="sm" onClick={startEdit} className="h-8 text-xs gap-1.5 border-border text-primary hover:bg-accent">
              <Pencil className="h-3.5 w-3.5" /> Editar
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {editMode ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CLIENTE_FIELDS.map(f => (
              <div className="space-y-1.5" key={f.key}>
                <Label className="text-xs font-medium text-muted-foreground">{f.label}</Label>
                <Input
                  type={f.type || "text"}
                  value={form[f.key] ?? ""}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  className="h-9 text-sm"
                />
              </div>
            ))}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Vendedor</Label>
              <Input value={vendedorNombre || "—"} disabled className="h-9 text-sm bg-muted/50" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5">
            <BigField label="Comunidad" value={item.communityname} />
            <BigField label="Administrador" value={item.adminname} />
            <BigField label="Email" value={item.adminemail} />
            <BigField label="Empresa Gestora" value={item.managementcompany} />
            <BigField label="Tipo" value={item.buildingtype} />
            <BigField label="Unidades" value={item.units?.toString()} />
            <BigField label="Dirección" value={item.buildingaddress} />
            <BigField label="Comuna" value={item.comuna} />
            <BigField label="Región" value={item.region} />
            <BigField label="Portero" value={item.nombre_portero} />
            <BigField label="Vendedor" value={vendedorNombre} />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Una columna de contactos (Reportes o Administración). Cada una guarda en su
// propia columna de la tabla `gestion`: `contacto_automatizaciones` (reportes) o
// `contacto_administracion` (facturas). El nombre se usa en el saludo del email.
const ContactoColumna = ({
  item,
  columna,
  titulo,
  descripcion,
  dotClass,
}: {
  item: any;
  columna: "contacto_automatizaciones" | "contacto_administracion";
  titulo: string;
  descripcion: string;
  dotClass: string;
}) => {
  const queryClient = useQueryClient();
  const [contactos, setContactos] = useState<ContactoAuto[]>(parseContactos(item[columna]));
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoEmail, setNuevoEmail] = useState("");
  const [saving, setSaving] = useState(false);

  const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

  const persist = async (lista: ContactoAuto[]) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("gestion")
        .update({ [columna]: lista as any, updated_at: new Date().toISOString() })
        .eq("id", item.id);
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ["edificio", item.id] });
    } catch (e) {
      console.error(e);
      toast.error("No se pudo guardar el contacto");
      throw e;
    } finally {
      setSaving(false);
    }
  };

  const addContacto = async () => {
    const nombre = nuevoNombre.trim();
    const email = nuevoEmail.trim().toLowerCase();
    if (!nombre) { toast.error("Ingresá el nombre"); return; }
    if (!isValidEmail(email)) { toast.error("Email inválido"); return; }
    if (contactos.some(c => c.email.toLowerCase() === email)) { toast.error("Ese email ya está en la lista"); return; }
    const lista = [...contactos, { nombre, email }];
    setContactos(lista);
    setNuevoNombre("");
    setNuevoEmail("");
    try { await persist(lista); toast.success("Contacto agregado"); } catch { setContactos(contactos); }
  };

  const removeContacto = async (idx: number) => {
    const prev = contactos;
    const lista = contactos.filter((_, i) => i !== idx);
    setContactos(lista);
    try { await persist(lista); toast.success("Contacto eliminado"); } catch { setContactos(prev); }
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <span className={cn("inline-block w-2 h-2 rounded-full", dotClass)}></span>
          <h4 className="text-sm font-semibold text-foreground">{titulo}</h4>
        </div>
        <p className="text-xs text-muted-foreground mt-1">{descripcion}</p>
      </div>

      {/* Agregar contacto */}
      <div className="flex flex-col gap-2">
        <Input
          placeholder="Nombre"
          value={nuevoNombre}
          onChange={e => setNuevoNombre(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addContacto(); } }}
          className="h-9 text-sm"
        />
        <div className="flex items-center gap-2">
          <Input
            type="email"
            placeholder="correo@ejemplo.com"
            value={nuevoEmail}
            onChange={e => setNuevoEmail(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addContacto(); } }}
            className="h-9 text-sm flex-1"
          />
          <Button size="sm" onClick={addContacto} disabled={saving || !nuevoNombre.trim() || !nuevoEmail.trim()} className="h-9 text-xs gap-1.5 bg-primary hover:bg-primary/90 shrink-0">
            <PlusIcon className="h-3.5 w-3.5" /> Agregar
          </Button>
        </div>
      </div>

      {/* Lista de contactos */}
      {contactos.length === 0 ? (
        <p className="text-xs text-muted-foreground italic">No hay contactos. Si no agregás ninguno, se usa el email del administrador.</p>
      ) : (
        <div className="space-y-2">
          {contactos.map((c, idx) => (
            <div key={`${c.email}-${idx}`} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/50 px-3 py-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{c.nombre || "—"}</p>
                  <p className="text-xs text-muted-foreground truncate">{c.email}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeContacto(idx)}
                disabled={saving}
                className="h-7 px-2 text-destructive hover:bg-destructive/10 shrink-0"
              >
                Quitar
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Tarjeta de contactos dividida en dos columnas: "Reportes" (reciben el reporte
// trimestral, columna `contacto_automatizaciones`) y "Administración" (reciben
// las facturas emitidas, columna `contacto_administracion`).
const ContactoAutomatizacionesCard = ({ item }: { item: any }) => {
  return (
    <Card className="border border-border shadow-sm rounded-xl bg-card">
      <CardHeader className="border-b border-border p-5">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-muted/50 rounded-md border border-border">
            <Mail className="h-4 w-4 text-primary" strokeWidth={1.75} />
          </div>
          <CardTitle className="text-base font-semibold text-foreground">Contacto Automatizaciones</CardTitle>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Separá quién recibe los emails de <strong>Reportes</strong> y los de <strong>Administración</strong> (facturas). El nombre se usa en el saludo del email.
        </p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="p-6">
            <ContactoColumna
              item={item}
              columna="contacto_automatizaciones"
              titulo="Reportes"
              descripcion="Reciben el reporte trimestral por email."
              dotClass="bg-primary"
            />
          </div>
          <div className="p-6 border-t md:border-t-0 md:border-l border-border">
            <ContactoColumna
              item={item}
              columna="contacto_administracion"
              titulo="Administración"
              descripcion="Reciben las facturas emitidas por email."
              dotClass="bg-success"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const PresupuestoContratoCard = ({ item, cliente, formatDate }: { item: any; cliente: any; formatDate: (d: string) => string }) => {
  const queryClient = useQueryClient();
  const datosPresupuesto = (item.data_presupuesto?.datos_presupuesto) || {};
  const dataContrato = item.data_contrato || {};
  const datosContrato = dataContrato.datos_contrato || {};
  const moneda = datosPresupuesto.moneda;
  const hasPresupuesto = Object.keys(datosPresupuesto).length > 0;
  const hasContrato = Object.keys(datosContrato).length > 0;

  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const buildForm = () => ({
    moneda: datosPresupuesto.moneda ?? "Pesos",
    presupuesto_total_deptos: datosPresupuesto.presupuesto_total_deptos ?? "",
    descuento_porcentaje: datosPresupuesto.descuento_porcentaje ?? "",
    precio_instalacion: datosPresupuesto.precio_instalacion ?? "",
    anos_contrato: datosPresupuesto.anos_contrato ?? "",
    matriz_principal: datosPresupuesto.matriz_principal ?? "",
    recirculacion: datosPresupuesto.recirculacion ?? "",
    torre_enfriamiento: !!datosPresupuesto.torre_enfriamiento,
    monto_renting: item.monto_renting ?? "",
    metodo_cobro: item.metodo_cobro ?? "Inmediato",
    fecha_contrato_firmado: (dataContrato.fecha_contrato_firmado ?? "").slice(0, 10),
    fecha_instalacion_equipos: (dataContrato.fecha_instalacion_equipos ?? "").slice(0, 10),
  });
  const [form, setForm] = useState(buildForm());
  const setF = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));
  const num = (v: any) => (v === "" || v == null ? null : Number(v));

  const startEdit = () => { setForm(buildForm()); setEditMode(true); };

  const save = async () => {
    setSaving(true);
    try {
      const newDatosPresupuesto = {
        ...datosPresupuesto,
        moneda: form.moneda,
        presupuesto_total_deptos: num(form.presupuesto_total_deptos),
        descuento_porcentaje: num(form.descuento_porcentaje),
        precio_instalacion: num(form.precio_instalacion),
        anos_contrato: num(form.anos_contrato),
        matriz_principal: num(form.matriz_principal),
        recirculacion: num(form.recirculacion),
        torre_enfriamiento: form.torre_enfriamiento,
      };
      const newDataPresupuesto = { ...(item.data_presupuesto || {}), datos_presupuesto: newDatosPresupuesto };
      const newDataContrato = {
        ...(item.data_contrato || {}),
        fecha_contrato_firmado: form.fecha_contrato_firmado || null,
        fecha_instalacion_equipos: form.fecha_instalacion_equipos || null,
      };
      const { error } = await supabase.from("gestion").update({
        data_presupuesto: newDataPresupuesto as any,
        data_contrato: newDataContrato as any,
        monto_renting: num(form.monto_renting),
        metodo_cobro: form.metodo_cobro,
        updated_at: new Date().toISOString(),
      }).eq("id", item.id);
      if (error) throw error;
      toast.success("Presupuesto y contrato actualizados");
      queryClient.invalidateQueries({ queryKey: ["edificio", item.id] });
      setEditMode(false);
    } catch (e) {
      console.error(e);
      toast.error("No se pudieron guardar los cambios");
    } finally {
      setSaving(false);
    }
  };

  const fmtMonto = (v: any) =>
    v == null || v === "" ? "—" : moneda === "UF"
      ? `${Number(v).toLocaleString("es-CL")} UF`
      : `$${Number(v).toLocaleString("es-CL")}`;

  const downloadPresupuesto = () => {
    const blob = generatePresupuestoPDF(cliente, datosPresupuesto);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `presupuesto_${cliente.communityname || 'edificio'}.pdf`; a.click();
    URL.revokeObjectURL(url);
  };

  const downloadContrato = () => {
    const blob = generateContratoPDF(
      {
        adminname: cliente.adminname || '',
        adminemail: cliente.adminemail || '',
        communityname: cliente.communityname || '',
        buildingaddress: cliente.buildingaddress || null,
        buildingtype: cliente.buildingtype || '',
        units: cliente.units || 0,
        vendedor: cliente.vendedor || null,
        monto: null,
      },
      datosContrato
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `contrato_${cliente.communityname || 'edificio'}.pdf`; a.click();
    URL.revokeObjectURL(url);
  };

  // Campo editable (label + input numérico/texto)
  const EditField = ({ label, k, type = "number", suffix }: { label: string; k: string; type?: string; suffix?: string }) => (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label}{suffix ? ` (${suffix})` : ""}</Label>
      <Input type={type} value={(form as any)[k] ?? ""} onChange={e => setF(k, e.target.value)} className="h-9 text-sm" />
    </div>
  );

  return (
    <Card className="border border-border shadow-sm rounded-xl bg-card">
      <CardHeader className="border-b border-border p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-muted/50 rounded-md border border-border">
              <FileText className="h-4 w-4 text-warning" strokeWidth={1.75} />
            </div>
            <CardTitle className="text-base font-semibold text-foreground">Presupuesto y Contrato</CardTitle>
          </div>
          {editMode ? (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditMode(false)} disabled={saving} className="h-8 text-xs">Cancelar</Button>
              <Button size="sm" onClick={save} disabled={saving} className="h-8 text-xs bg-primary hover:bg-primary/90">
                {saving ? "Guardando..." : "Guardar"}
              </Button>
            </div>
          ) : (
            <Button variant="outline" size="sm" onClick={startEdit} className="h-8 text-xs gap-1.5 border-border text-primary hover:bg-accent">
              <Pencil className="h-3.5 w-3.5" /> Editar
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* Presupuesto */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-medium text-primary bg-accent px-3 py-1.5 rounded-md border border-primary/20">Presupuesto</h4>
            {!editMode && hasPresupuesto && (
              <Button variant="ghost" size="sm" onClick={downloadPresupuesto} className="h-auto p-0 text-xs text-primary font-semibold hover:underline gap-1.5">
                <Download className="h-3.5 w-3.5" /> Descargar PDF
              </Button>
            )}
          </div>
          {editMode ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Moneda</Label>
                <Select value={form.moneda} onValueChange={v => setF("moneda", v)}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pesos">Pesos (CLP)</SelectItem>
                    <SelectItem value="UF">UF</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <EditField label="Presup. total deptos" k="presupuesto_total_deptos" />
              <EditField label="Descuento" k="descuento_porcentaje" suffix="%" />
              <EditField label="Precio instalación" k="precio_instalacion" />
              <EditField label="Años contrato" k="anos_contrato" />
              <EditField label="Renting mensual" k="monto_renting" />
              <EditField label="Matriz principal" k="matriz_principal" />
              <EditField label="Recirculación" k="recirculacion" />
              <div className="flex items-center justify-between p-3 border border-border rounded-lg bg-muted/50 col-span-2 sm:col-span-1">
                <Label className="text-xs font-medium text-muted-foreground">Torre enfriamiento</Label>
                <Switch checked={form.torre_enfriamiento} onCheckedChange={v => setF("torre_enfriamiento", v)} />
              </div>
            </div>
          ) : hasPresupuesto ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-4">
              <BigField label="Moneda" value={moneda} />
              <BigField label="Presup. total deptos" value={fmtMonto(datosPresupuesto.presupuesto_total_deptos)} />
              <BigField label="Descuento" value={datosPresupuesto.descuento_porcentaje != null ? `${datosPresupuesto.descuento_porcentaje}%` : "—"} />
              <BigField label="Precio instalación" value={fmtMonto(datosPresupuesto.precio_instalacion)} />
              <BigField label="Años contrato" value={datosPresupuesto.anos_contrato ? `${datosPresupuesto.anos_contrato} años` : "—"} />
              <BigField label="Renting mensual" value={fmtMonto(item.monto_renting)} />
              <BigField label="Matriz principal" value={datosPresupuesto.matriz_principal?.toString()} />
              <BigField label="Recirculación" value={datosPresupuesto.recirculacion?.toString()} />
              <BigField label="Torre enfriamiento" value={datosPresupuesto.torre_enfriamiento ? "Sí" : "No"} />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Sin datos de presupuesto.</p>
          )}
        </div>

        <div className="border-t border-border" />

        {/* Contrato */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-medium text-success bg-success/10 px-3 py-1.5 rounded-md border border-success/20">Contrato</h4>
            {!editMode && hasContrato && (
              <Button variant="ghost" size="sm" onClick={downloadContrato} className="h-auto p-0 text-xs text-primary font-semibold hover:underline gap-1.5">
                <Download className="h-3.5 w-3.5" /> Descargar PDF
              </Button>
            )}
          </div>
          {editMode ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Método de cobro</Label>
                <Select value={form.metodo_cobro} onValueChange={v => setF("metodo_cobro", v)}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Inmediato">Inmediato</SelectItem>
                    <SelectItem value="Emisión de Factura">Emisión de Factura</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <EditField label="Fecha firma" k="fecha_contrato_firmado" type="date" />
              <EditField label="Fecha instalación" k="fecha_instalacion_equipos" type="date" />
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-4">
              <BigField label="Método de cobro" value={item.metodo_cobro} />
              <BigField label="Fecha firma" value={dataContrato.fecha_contrato_firmado ? formatDate(dataContrato.fecha_contrato_firmado) : "—"} />
              <BigField label="Fecha instalación" value={dataContrato.fecha_instalacion_equipos ? formatDate(dataContrato.fecha_instalacion_equipos) : "—"} />
            </div>
          )}
          {!editMode && dataContrato.doc_contrato && (
            <a href={dataContrato.doc_contrato} target="_blank" rel="noopener noreferrer" className="text-xs text-primary font-semibold hover:underline flex items-center gap-1.5 w-fit">
              <FileText className="h-3.5 w-3.5" /> Ver contrato subido
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const InfoRow = ({ label, value, icon: Icon }: { label: string; value?: string; icon?: any }) => {
  if (!value) return null;
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="text-xs font-medium text-muted-foreground shrink-0">{label}</span>
      <span className="text-xs font-medium text-foreground text-right truncate max-w-[180px]">{value}</span>
    </div>
  );
};

interface ReportCardProps {
  title: string;
  value: string;
  icon: any;
  iconColor: string;
  iconBg: string;
}

const ReportCard = ({ title, value, icon: Icon, iconColor, iconBg }: ReportCardProps) => (
  <Card className="border border-border shadow-sm rounded-xl bg-card overflow-hidden transition-all hover:shadow-md">
    <CardContent className="p-6">
      <div className="flex justify-between items-start mb-4">
        <div className={cn("p-2.5 rounded-lg shrink-0", iconBg)}>
          <Icon className={cn("h-5 w-5", iconColor)} strokeWidth={1.75} />
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground">{title}</p>
        <h3 className="text-lg font-semibold text-foreground leading-tight truncate tracking-tight">{value}</h3>
      </div>
    </CardContent>
  </Card>
);

export default EdificioDetail;
