import type { ReactNode } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Building2, CheckCircle, Download, FileText, Loader2, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ActionBar from "@/components/layout/ActionBar";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import DataList, { type DataItem } from "@/features/presupuestos/components/DataList";
import { usePresupuestoVisible } from "@/features/presupuestos/hooks/usePresupuesto";
import { basePresupuestos, descargarPresupuesto, estadoPresupuestoClass, tieneDocumento } from "@/features/presupuestos/quote";
import { cn } from "@/lib/utils";

const fecha = (value?: string | null) => {
  if (!value) return "—";
  try {
    return format(new Date(value), "d 'de' MMMM, yyyy", { locale: es });
  } catch {
    return "—";
  }
};

const numero = (value: unknown) => (typeof value === "number" && value > 0 ? value.toLocaleString("es-CL") : "—");

const monto = (value: unknown, moneda?: string) => {
  if (typeof value !== "number" || value <= 0) return "—";
  return moneda === "UF" ? `${value.toLocaleString("es-CL")} UF` : `$${value.toLocaleString("es-CL")}`;
};

/** Detalle de solo lectura de un presupuesto (reemplaza al popup "Ver"). */
const PresupuestoDetalle = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const lista = basePresupuestos(useLocation().pathname);
  const { quote, isLoading } = usePresupuestoVisible(id);

  const shell = (children: ReactNode) => (
    <PageShell title="Presupuestos enviados" description="Detalle del presupuesto" className="space-y-4 md:p-6">{children}</PageShell>
  );

  if (isLoading) {
    return shell(
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Cargando presupuesto...
      </div>
    );
  }

  if (!quote) {
    return shell(
      <div className="py-20 text-center">
        <p className="text-sm text-muted-foreground">No se encontró el presupuesto.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate(lista)}>Volver a presupuestos</Button>
      </div>
    );
  }

  const datos = (quote.datos_presupuesto ?? {}) as Record<string, unknown>;
  const moneda = datos.moneda as string | undefined;

  const edificio: DataItem[] = [
    { label: "Comunidad", value: quote.communityname || "—" },
    { label: "Dirección", value: quote.buildingaddress || "—" },
    { label: "Comuna", value: quote.comuna || "—" },
    { label: "Región", value: quote.region || "—" },
    { label: "Tipo de propiedad", value: quote.buildingtype || "—" },
    { label: "Unidades", value: numero(quote.units) },
  ];

  const contacto: DataItem[] = [
    { label: "Administrador", value: quote.adminname || "—" },
    { label: "Email de contacto", value: quote.adminemail || "—" },
    { label: "Administradora", value: quote.managementcompany || "—" },
    { label: "Vendedor asignado", value: quote.vendedor || "Sin asignar" },
    { label: "Estado del prospecto", value: quote.estado_contacto || "No definido" },
    { label: "Contactos adicionales", value: String(quote.additional_at?.length ?? 0) },
  ];

  const presupuesto: DataItem[] = [
    { label: "Enviado el", value: fecha(quote.created_at) },
    { label: "Aprobado el", value: fecha(quote.fecha_aprobacion) },
    { label: "Moneda", value: moneda === "UF" ? "UF" : moneda ? "Pesos (CLP)" : "—" },
    { label: "Presupuesto total deptos", value: monto(datos.presupuesto_total_deptos, moneda) },
    { label: "Descuento", value: typeof datos.descuento_porcentaje === "number" && datos.descuento_porcentaje > 0 ? `${datos.descuento_porcentaje}%` : "—" },
    { label: "Precio instalación", value: monto(datos.precio_instalacion, moneda) },
    { label: "Años de contrato", value: numero(datos.anos_contrato) },
    { label: "Matriz principal", value: numero(datos.matriz_principal) },
    { label: "Recirculación", value: numero(datos.recirculacion) },
    { label: "Torre de enfriamiento", value: datos.torre_enfriamiento ? "Sí" : "No" },
    { label: "Documento", value: quote.doc_presupuesto ? "Cargado manualmente" : "Plantilla del sistema" },
  ];

  return shell(
    <>
      <ActionBar
        onBack={() => navigate(lista)}
        title={quote.communityname || "Presupuesto"}
        subtitle={
          <Badge className={cn("font-medium", estadoPresupuestoClass(quote.status))}>{quote.status}</Badge>
        }
        actions={
          <>
            <Button type="button" variant="outline" className="gap-2" disabled={!tieneDocumento(quote)} onClick={() => descargarPresupuesto(quote)}>
              <Download className="h-4 w-4" />
              Descargar presupuesto
            </Button>
            {quote.status === "Enviado" && (
              <Button type="button" className="gap-2" onClick={() => navigate(`${lista}/${quote.presupuesto_id}/aceptar`)}>
                <CheckCircle className="h-4 w-4" />
                Aceptar presupuesto
              </Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <SectionCard icon={Building2} title="Información del edificio" description="Comunidad y ubicación" contentClassName="p-0" cardClassName="h-full">
          <DataList items={edificio} />
        </SectionCard>
        <SectionCard icon={UserRound} title="Contacto y administración" description="Administrador y vendedor" contentClassName="p-0" cardClassName="h-full">
          <DataList items={contacto} />
        </SectionCard>
        <SectionCard icon={FileText} title="Detalle comercial" description="Valores del presupuesto" contentClassName="p-0" cardClassName="h-full md:col-span-2 xl:col-span-1">
          <DataList items={presupuesto} />
        </SectionCard>
      </div>
    </>
  );
};

export default PresupuestoDetalle;
