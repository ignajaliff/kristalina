import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, Calculator, FileText, Mail, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import ExitDialog from "@/components/layout/ExitDialog";
import { useExitGuard } from "@/components/layout/useExitGuard";
import FinalActionCard, { type FinalCheck } from "@/components/layout/FinalActionCard";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import SectionCard from "@/components/layout/SectionCard";
import DatosPresupuestoFields from "@/features/presupuestos/components/DatosPresupuestoFields";
import DocumentoPresupuestoSection, { type ModoDocumento } from "@/features/presupuestos/components/DocumentoPresupuestoSection";
import EnvioEmailSection from "@/features/presupuestos/components/EnvioEmailSection";
import { useEnviarPresupuesto } from "@/features/presupuestos/hooks/useEnviarPresupuesto";
import { DATOS_PRESUPUESTO_INICIALES, camposPresupuestoFaltantes, type DatosPresupuesto } from "@/features/presupuestos/types";
import ProspectoResumenStrip from "@/features/prospectos/components/ProspectoResumenStrip";
import { useProspecto } from "@/features/prospectos/hooks/useProspectos";
import { useProspectosScope } from "@/features/prospectos/hooks/useProspectosScope";
import { ESTADOS_PROSPECTO, camposProspectoFaltantes } from "@/features/prospectos/types";

const alertaClass = "flex shrink-0 items-start gap-2.5 rounded-2xl bg-destructive-soft px-4 py-3 text-sm text-foreground shadow-[inset_0_0_0_1px_hsl(var(--destructive-border))]";

/** Creación y envío del presupuesto de un prospecto, en una sola pantalla. */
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
  /** Ya intentó crear: desde ahí se marcan en rojo los datos del presupuesto que faltan. */
  const [intento, setIntento] = useState(false);

  const hayDatosCargados =
    (Object.keys(DATOS_PRESUPUESTO_INICIALES) as (keyof DatosPresupuesto)[]).some((k) => datos[k] !== DATOS_PRESUPUESTO_INICIALES[k]) ||
    modo !== "manual" ||
    !!archivo ||
    enviarEmail;
  const guard = useExitGuard(hayDatosCargados && !isSubmitting);

  const seccion = isSeller ? "Mis prospectos" : "Prospectos";
  const disponible = !!prospecto && (ESTADOS_PROSPECTO as readonly string[]).includes(prospecto.estado_contacto ?? "");

  if (isLoading || !prospecto || !disponible) {
    return (
      <PageShell title="Enviar presupuesto" onBack={() => navigate(base)} backLabel="Volver a prospectos" breadcrumb={[seccion, "Presupuesto"]}>
        {isLoading ? (
          <PageState variant="loading" title="Cargando prospecto..." />
        ) : (
          <PageState
            icon={prospecto ? FileText : SearchX}
            title={prospecto ? "Este prospecto ya tiene un presupuesto enviado" : "No se encontró el prospecto"}
            action={
              <Button variant="outline" onClick={() => navigate(base)}>
                Volver a prospectos
              </Button>
            }
          />
        )}
      </PageShell>
    );
  }

  const faltantes = camposProspectoFaltantes(prospecto);
  const faltantesDatos = camposPresupuestoFaltantes(datos);
  const sinDocumento = modo === "manual" && !archivo;
  const puedeCrear = !isSubmitting && !sinDocumento && faltantes.length === 0;

  const crear = async () => {
    // Misma validación que hace `enviar`; acá además se marcan los campos en la página.
    if (faltantesDatos.length > 0) {
      setIntento(true);
      return;
    }
    const ok = await enviar({
      cliente: prospecto,
      datos,
      archivo: modo === "manual" ? archivo : null,
      enviarEmail,
    });
    if (ok) navigate(base);
  };

  const checks: FinalCheck[] = [
    { label: "Datos del prospecto", ok: faltantes.length === 0 },
    { label: "Datos del presupuesto", ok: faltantesDatos.length === 0 },
    { label: modo === "manual" ? "Documento" : "Documento automático", ok: !sinDocumento },
    ...(enviarEmail ? [{ label: "Se enviará por email", ok: true }] : []),
  ];

  return (
    <PageShell
      fit
      title="Enviar presupuesto"
      onBack={() => guard.salir(() => navigate(detalle))}
      backLabel="Volver al prospecto"
      breadcrumb={[seccion, prospecto.communityname, "Presupuesto"]}
    >
      {faltantes.length > 0 && (
        <div role="alert" className={alertaClass}>
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" strokeWidth={2} />
          <p>
            Faltan datos del prospecto: {faltantes.join(", ")}.{" "}
            <Link to={detalle} className="font-medium text-primary underline-offset-4 hover:underline">
              Completarlos
            </Link>
          </p>
        </div>
      )}
      {intento && faltantesDatos.length > 0 && (
        <div role="alert" className={alertaClass}>
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" strokeWidth={2} />
          <p>Completa los datos del presupuesto: {faltantesDatos.join(", ")}.</p>
        </div>
      )}

      <ProspectoResumenStrip prospecto={prospecto} />

      {/* Entre lg y xl todo va en una columna y esta zona hace scroll; desde xl son dos columnas con scroll propio. */}
      <div className="grid content-start gap-4 lg:-m-px lg:min-h-0 lg:flex-1 lg:auto-rows-max lg:overflow-y-auto lg:p-px xl:auto-rows-auto xl:grid-cols-[minmax(0,1fr)_380px] xl:grid-rows-[minmax(0,1fr)] xl:content-stretch xl:overflow-visible">
        <SectionCard icon={Calculator} title="Datos del presupuesto" description="Se usan en el contrato y en la gestión del edificio" scroll contentClassName="pb-1">
          <DatosPresupuestoFields
            datos={datos}
            onChange={(field, value) => setDatos((prev) => ({ ...prev, [field]: value }))}
            columns={3}
            mostrarFaltantes={intento}
          />
        </SectionCard>

        <div className="flex flex-col gap-4 xl:-m-px xl:min-h-0 xl:overflow-y-auto xl:p-px">
          <SectionCard icon={FileText} title="Documento" description="Cómo se arma el presupuesto" cardClassName="shrink-0">
            <DocumentoPresupuestoSection modo={modo} onModoChange={setModo} archivo={archivo} onArchivoChange={setArchivo} />
          </SectionCard>

          <SectionCard icon={Mail} title="Envío al cliente" description="Confirma si se envía ahora" cardClassName="flex-1">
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

      <FinalActionCard
        title={`Listo para crear el presupuesto de ${prospecto.communityname}`}
        checks={checks}
        buttonLabel={enviarEmail ? "Crear y enviar presupuesto" : "Crear presupuesto"}
        loadingLabel="Creando…"
        loading={isSubmitting}
        disabled={!puedeCrear}
        onClick={crear}
      />

      <ExitDialog
        open={guard.abierto}
        onClose={guard.cancelar}
        title="¿Salir sin crear el presupuesto?"
        description={`Los datos que ingresaste para ${prospecto.communityname} se van a perder.`}
        onDiscard={guard.continuar}
        discardLabel="Descartar y salir"
      />
    </PageShell>
  );
};

export default EnviarPresupuesto;
