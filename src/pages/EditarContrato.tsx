import { useEffect, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarClock, FileSignature, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ActionBar from "@/components/layout/ActionBar";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import { fieldLabelClass } from "@/components/layout/styles";
import ConfiguracionPagosSection from "@/features/contratos/components/ConfiguracionPagosSection";
import { useContrato } from "@/features/contratos/hooks/useContrato";
import { INSTALACION_COMPLETADA, useModificarContrato, type EstadosContratoForm } from "@/features/contratos/hooks/useModificarContrato";
import { CONFIGURACION_PAGOS_INICIAL, configuracionPagosValida } from "@/features/contratos/pagos";

const LISTA = "/admin/accepted-quotes";

/** Modificar estados de un contrato (reemplaza al popup y al popup de configuración de pagos). */
const EditarContrato = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: contrato, isLoading } = useContrato(id);
  const modificar = useModificarContrato(() => navigate(LISTA));

  const [form, setForm] = useState<EstadosContratoForm>({
    estado_contrato: "",
    estado_equipos: "",
    fecha_contrato_firmado: "",
    fecha_instalacion_equipos: "",
  });
  const [pagos, setPagos] = useState(CONFIGURACION_PAGOS_INICIAL);

  useEffect(() => {
    if (contrato) {
      setForm({
        estado_contrato: contrato.estado_contrato,
        estado_equipos: contrato.estado_equipos,
        fecha_contrato_firmado: contrato.fecha_contrato_firmado || "",
        fecha_instalacion_equipos: contrato.fecha_instalacion_equipos || "",
      });
    }
  }, [contrato]);

  const shell = (children: ReactNode) => (
    <PageShell title="Gestión de contratos" description="Modificar estados" className="space-y-4 md:p-6">{children}</PageShell>
  );

  if (isLoading) {
    return shell(
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Cargando contrato...
      </div>
    );
  }

  if (!contrato) {
    return shell(
      <div className="py-20 text-center">
        <p className="text-sm text-muted-foreground">No se encontró el contrato. Puede que el cliente ya esté en Gestión de edificios.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate(LISTA)}>Volver a contratos</Button>
      </div>
    );
  }

  // Al marcar la instalación como completada se pide el calendario de pagos y el cliente pasa a Gestión.
  const completaInstalacion = form.estado_equipos === INSTALACION_COMPLETADA && contrato.estado_equipos !== INSTALACION_COMPLETADA;
  const configuracion = configuracionPagosValida(pagos);
  const pending = modificar.isPending;
  const cliente = contrato.prospectos;

  const guardar = () => {
    if (completaInstalacion && !configuracion) return;
    modificar.mutate({ contrato, form, pagos: completaInstalacion ? configuracion! : undefined });
  };

  const info = [
    {
      label: "Comunidad",
      value: cliente?.communityname ?? "Sin nombre",
      hint: [cliente?.buildingtype, cliente?.units ? `${cliente.units} unidades` : null].filter(Boolean).join(" · ") || "—",
    },
    { label: "Administrador", value: cliente?.adminname ?? "—", hint: cliente?.adminemail ?? "—" },
    { label: "Vendedor", value: cliente?.vendedor || "Sin asignar", hint: cliente?.buildingaddress || "Sin dirección" },
  ];

  return shell(
    <>
      <ActionBar
        onBack={() => !pending && navigate(LISTA)}
        title="Modificar estados"
        subtitle={cliente?.communityname}
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => navigate(LISTA)} disabled={pending}>
              Cancelar
            </Button>
            <Button type="button" onClick={guardar} disabled={pending || (completaInstalacion && !configuracion)} className="gap-2">
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              {pending ? "Guardando..." : completaInstalacion ? "Confirmar y generar pagos" : "Guardar cambios"}
            </Button>
          </>
        }
      />

      <Card className="overflow-hidden rounded-xl border-primary bg-primary text-primary-foreground">
        <dl className="grid grid-cols-1 gap-px bg-primary-foreground/15 sm:grid-cols-3">
          {info.map((item) => (
            <div key={item.label} className="min-w-0 bg-primary px-5 py-2.5">
              <dt className="text-xs text-primary-foreground/70">{item.label}</dt>
              <dd className="mt-0.5 truncate text-sm font-semibold" title={item.value}>{item.value}</dd>
              <dd className="truncate text-xs text-primary-foreground/80" title={item.hint}>{item.hint}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <SectionCard icon={FileSignature} title="Estados del contrato" description="Firma del contrato e instalación de equipos">
          <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="estado-contrato" className={fieldLabelClass}>Estado del contrato</Label>
              <Select value={form.estado_contrato} onValueChange={(v) => setForm((p) => ({ ...p, estado_contrato: v }))} disabled={pending}>
                <SelectTrigger id="estado-contrato" className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Contrato no firmado">Contrato no firmado</SelectItem>
                  <SelectItem value="Contrato firmado">Contrato firmado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fecha-contrato" className={fieldLabelClass}>Fecha de contrato firmado</Label>
              <Input
                id="fecha-contrato"
                type="date"
                className="h-9"
                disabled={pending}
                value={form.fecha_contrato_firmado}
                onChange={(e) => setForm((p) => ({ ...p, fecha_contrato_firmado: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="estado-equipos" className={fieldLabelClass}>Estado de los equipos</Label>
              <Select value={form.estado_equipos} onValueChange={(v) => setForm((p) => ({ ...p, estado_equipos: v }))} disabled={pending}>
                <SelectTrigger id="estado-equipos" className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Equipos sin instalar">Equipos sin instalar</SelectItem>
                  <SelectItem value="En espera de instalacion">En espera de instalación</SelectItem>
                  <SelectItem value={INSTALACION_COMPLETADA}>Instalación completada</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fecha-instalacion" className={fieldLabelClass}>Fecha de instalación</Label>
              <Input
                id="fecha-instalacion"
                type="date"
                className="h-9"
                disabled={pending}
                value={form.fecha_instalacion_equipos}
                onChange={(e) => setForm((p) => ({ ...p, fecha_instalacion_equipos: e.target.value }))}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard icon={CalendarClock} title="Configuración de pagos" description="Calendario de facturación del edificio">
          {completaInstalacion ? (
            <ConfiguracionPagosSection value={pagos} onChange={setPagos} disabled={pending} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Cuando marques los equipos como «Instalación completada», acá se configura el calendario de pagos y el
              cliente pasa a Gestión de edificios.
            </p>
          )}
        </SectionCard>
      </div>
    </>
  );
};

export default EditarContrato;
