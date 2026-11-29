import { useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, Calculator, FileText, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import ActionBar from "@/components/layout/ActionBar";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import DatosPresupuestoFields from "@/features/presupuestos/components/DatosPresupuestoFields";
import DocumentoPresupuestoSection, { type ModoDocumento } from "@/features/presupuestos/components/DocumentoPresupuestoSection";
import EnvioEmailSection from "@/features/presupuestos/components/EnvioEmailSection";
import { useEnviarPresupuesto } from "@/features/presupuestos/hooks/useEnviarPresupuesto";
import { DATOS_PRESUPUESTO_INICIALES, type DatosPresupuesto } from "@/features/presupuestos/types";
import { useProspecto } from "@/features/prospectos/hooks/useProspectos";
import { useProspectosScope } from "@/features/prospectos/hooks/useProspectosScope";
import { ESTADOS_PROSPECTO, camposProspectoFaltantes, tipoEdificioLabel } from "@/features/prospectos/types";

/** Creación y envío del presupuesto de un prospecto (reemplaza al popup). */
const EnviarPresupuesto = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { base, isSeller, vendedorId } = useProspectosScope();
  const detalle = `${base}/${id}`;
  const { data, isLoading } = useProspecto(id);
  // El vendedor solo puede cotizar sus propios prospectos.
  const prospecto = data && isSeller && data.vendedor_id !== vendedorId ? null : data;
  const { enviar, isSubmitting } = useEnviarPresupuesto();

  const [datos, setDatos] = useState<DatosPresupuesto>(DATOS_PRESUPUESTO_INICIALES);
  const [modo, setModo] = useState<ModoDocumento>("manual");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [enviarEmail, setEnviarEmail] = useState(false);

  const shell = (children: ReactNode) => (
    <PageShell title={isSeller ? "Mis prospectos" : "Prospectos"} description="Enviar presupuesto" className="space-y-4 md:p-6">{children}</PageShell>
  );

  if (isLoading) {
    return shell(
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Cargando prospecto...
      </div>
    );
  }

  if (!prospecto || !(ESTADOS_PROSPECTO as readonly string[]).includes(prospecto.estado_contacto ?? "")) {
    return shell(
      <div className="py-20 text-center">
        <p className="text-sm text-muted-foreground">
          {prospecto ? "Este prospecto ya tiene un presupuesto enviado." : "No se encontró el prospecto."}
        </p>
        <Button variant="outline" className="mt-4" onClick={() => navigate(base)}>Volver a prospectos</Button>
      </div>
    );
  }

  const faltantes = camposProspectoFaltantes(prospecto);
  const sinDocumento = modo === "manual" && !archivo;
  const puedeCrear = !isSubmitting && !sinDocumento && faltantes.length === 0;

  const crear = async () => {
    const ok = await enviar({
      cliente: prospecto,
      datos,
      archivo: modo === "manual" ? archivo : null,
      enviarEmail,
    });
    if (ok) navigate(base);
  };

  const info = [
    {
      label: "Comunidad",
      value: prospecto.communityname,
      hint: `${tipoEdificioLabel(prospecto.buildingtype)}${prospecto.units ? ` · ${prospecto.units} unidades` : ""}`,
    },
    {
      label: "Ubicación",
      value: prospecto.buildingaddress || "Sin dirección",
      hint: [prospecto.comuna, prospecto.region].filter(Boolean).join(", ") || "—",
    },
    { label: "Administrador", value: prospecto.adminname, hint: prospecto.adminemail },
  ];

  return shell(
    <>
      <ActionBar
        onBack={() => navigate(detalle)}
        title="Enviar presupuesto"
        subtitle={prospecto.communityname}
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => navigate(detalle)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="button" onClick={crear} disabled={!puedeCrear} className="gap-2">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {enviarEmail ? "Crear y enviar presupuesto" : "Crear presupuesto"}
            </Button>
          </>
        }
      />

      {faltantes.length > 0 && (
        <div className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <p className="text-foreground">
            Faltan datos del prospecto: {faltantes.join(", ")}.{" "}
            <Link to={detalle} className="font-medium text-primary underline-offset-4 hover:underline">Completarlos</Link>
          </p>
        </div>
      )}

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

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <SectionCard icon={Calculator} title="Datos del presupuesto" description="Se usan en el contrato y en la gestión del edificio">
          <DatosPresupuestoFields datos={datos} onChange={(field, value) => setDatos((prev) => ({ ...prev, [field]: value }))} columns={3} />
        </SectionCard>

        <div className="space-y-4">
          <SectionCard icon={FileText} title="Documento" description="Cómo se arma el presupuesto" contentClassName="p-4">
            <DocumentoPresupuestoSection modo={modo} onModoChange={setModo} archivo={archivo} onArchivoChange={setArchivo} />
          </SectionCard>

          <SectionCard icon={Mail} title="Envío al cliente" description="Confirma si se envía ahora" contentClassName="p-4">
            <EnvioEmailSection
              enviarEmail={enviarEmail}
              onEnviarEmailChange={setEnviarEmail}
              comunidad={prospecto.communityname}
              adminName={prospecto.adminname}
              adminEmail={prospecto.adminemail}
            />
          </SectionCard>
        </div>
      </div>
    </>
  );
};

export default EnviarPresupuesto;
