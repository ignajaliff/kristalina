import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Building2, ClipboardCheck, Images, Mail, NotebookPen, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import ExitDialog from "@/components/layout/ExitDialog";
import { useExitGuard } from "@/components/layout/useExitGuard";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import { SectionHeader } from "@/components/layout/SectionCard";
import StatusPill from "@/components/layout/StatusPill";
import { WizardCard, type WizardStep } from "@/components/layout/StepRail";
import ImagesPicker from "@/features/edificios/components/ImagesPicker";
import NuevoReporteFooter, { type ReporteCheck } from "@/features/edificios/components/NuevoReporteFooter";
import {
  ReporteCierreFields,
  ReporteEnvioEmail,
  ReporteEvaluacionFields,
  ReporteMantenimientoFields,
} from "@/features/edificios/components/ReporteFormSections";
import { useEdificio } from "@/features/edificios/hooks/useEdificio";
import { REPORTE_FORM_INICIAL, crearReporte, type ReporteFormValues } from "@/features/edificios/reportes/crearReporte";
import { enviarReporteEnSegundoPlano } from "@/features/edificios/reportes/emailStatusStore";

const SECCION = "Gestión de edificios";
const ULTIMO_PASO = 3;

/** Creación de un reporte del edificio en cuatro pasos, con fotos y PDF. */
const NuevoReporte = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: item, isLoading } = useEdificio(id);

  const [form, setForm] = useState<ReporteFormValues>(REPORTE_FORM_INICIAL);
  // Imágenes del reporte: cantidad libre, en el orden en que se agregan.
  const [images, setImages] = useState<File[]>([]);
  const [enviarEmail, setEnviarEmail] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState(false);

  const set = <K extends keyof ReporteFormValues>(field: K, value: ReporteFormValues[K]) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const tocado = images.length > 0 || (Object.keys(REPORTE_FORM_INICIAL) as (keyof ReporteFormValues)[]).some((k) => form[k] !== REPORTE_FORM_INICIAL[k]);
  const guard = useExitGuard(tocado && !isCreating);
  const volverUrl = `/admin/edificios/${id}?tab=reportes`;

  if (isLoading || !item) {
    return (
      <PageShell title="Nuevo reporte" breadcrumb={[SECCION, "Nuevo reporte"]} onBack={() => navigate("/admin/edificios")}>
        {isLoading ? (
          <PageState variant="loading" title="Cargando edificio..." />
        ) : (
          <PageState icon={Building2} title="Edificio no encontrado" action={<Button variant="outline" onClick={() => navigate("/admin/edificios")}>Volver</Button>} />
        )}
      </PageShell>
    );
  }

  const evaluacionLista = !!form.efectividad && !!form.condicionGeneral;
  const fotosTxt = `${images.length} ${images.length === 1 ? "foto" : "fotos"}`;

  const steps: WizardStep[] = [
    { title: "Evaluación", description: form.efectividad ? `${form.efectividad} · ${form.condicionGeneral || "—"}` : "Efectividad y condición" },
    { title: "Mantenimiento", description: form.requiereMantenimiento ? "Requiere mantenimiento" : "No requiere" },
    { title: "Observaciones", description: form.conclusion || form.observacionesGenerales ? "Con observaciones" : "Cierre del reporte" },
    { title: "Fotos y envío", description: `${fotosTxt} · ${enviarEmail ? "con email" : "sin email"}` },
  ];

  const checksEvaluacion: ReporteCheck[] = [
    { label: "Efectividad", ok: !!form.efectividad },
    { label: "Condición general", ok: !!form.condicionGeneral },
  ];

  const handleCreateReport = async () => {
    if (!form.efectividad || !form.condicionGeneral) {
      toast.error("Completa los campos obligatorios");
      setTried(true);
      setStep(0);
      return;
    }
    setIsCreating(true);
    try {
      const creado = await crearReporte(item, form, images);
      toast.success("Reporte creado exitosamente");
      // Refresca la lista (aparece el nuevo) y, si corresponde, envía el email en
      // segundo plano: el progreso se ve en la fila del reporte, en el detalle.
      await queryClient.invalidateQueries({ queryKey: ['reportes', item.id] });
      if (enviarEmail) void enviarReporteEnSegundoPlano(item, creado);
      navigate(volverUrl);
    } catch (err) {
      if (import.meta.env.DEV) console.error(err);
      toast.error("Error al crear el reporte");
    } finally {
      setIsCreating(false);
    }
  };

  const siguiente = () => {
    if (step === 0 && !evaluacionLista) {
      setTried(true);
      return;
    }
    setTried(false);
    setStep((s) => Math.min(ULTIMO_PASO, s + 1));
  };

  const esUltimo = step === ULTIMO_PASO;

  return (
    <PageShell
      fit
      title="Nuevo reporte"
      breadcrumb={[SECCION, item.communityname || "Edificio", "Nuevo reporte"]}
      onBack={() => guard.salir(() => navigate(volverUrl))}
      backLabel="Volver a los reportes"
      status={<StatusPill tone="primary" size="md" dot>Borrador</StatusPill>}
      mobileTitle="Nuevo reporte"
    >
      <WizardCard
        steps={steps}
        current={step}
        onStepClick={isCreating ? undefined : setStep}
        className="lg:min-h-0 lg:flex-1 lg:grid-rows-[minmax(0,1fr)]"
        footer={
          <NuevoReporteFooter
            title={esUltimo ? `Crear el reporte de ${item.communityname || "este edificio"}` : `Paso ${step + 1} de ${steps.length} · ${steps[step].title}`}
            checks={esUltimo ? [...checksEvaluacion, { label: images.length ? fotosTxt : "Sin fotos", ok: images.length > 0, optional: true }] : step === 0 ? checksEvaluacion : []}
            showErrors={tried}
            onBack={step > 0 ? () => setStep((s) => s - 1) : undefined}
            primaryLabel={esUltimo ? (isCreating ? "Creando…" : "Crear reporte") : `Siguiente: ${steps[step + 1].title}`}
            onPrimary={esUltimo ? handleCreateReport : siguiente}
            loading={isCreating}
            disabled={esUltimo && !evaluacionLista}
          />
        }
      >
        <div key={step} className="flex animate-enter flex-col gap-5">
          {step === 0 && (
            <>
              <SectionHeader icon={ClipboardCheck} title="Evaluación" description="Efectividad y condición general" />
              <ReporteEvaluacionFields form={form} set={set} showErrors={tried} />
            </>
          )}
          {step === 1 && (
            <>
              <SectionHeader icon={Wrench} title="Mantenimiento" description="Necesidad y próxima fecha" />
              <ReporteMantenimientoFields form={form} set={set} />
            </>
          )}
          {step === 2 && (
            <>
              <SectionHeader icon={NotebookPen} title="Observaciones y conclusión" description="Cierre del reporte" />
              <ReporteCierreFields form={form} set={set} />
            </>
          )}
          {step === 3 && (
            <div className="grid grid-cols-1 gap-x-8 gap-y-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
              <div className="flex min-w-0 flex-col gap-4">
                <SectionHeader icon={Images} title="Imágenes del reporte" description={images.length ? `${fotosTxt} · opcional` : "Opcional"} />
                <ImagesPicker files={images} onChange={setImages} />
              </div>
              <div className="flex min-w-0 flex-col gap-4">
                <SectionHeader icon={Mail} title="Envío por email" description="Se envía con el PDF adjunto" />
                <ReporteEnvioEmail item={item} enviarEmail={enviarEmail} onChange={setEnviarEmail} />
              </div>
            </div>
          )}
        </div>
      </WizardCard>

      <ExitDialog
        open={guard.abierto}
        onClose={guard.cancelar}
        title="¿Salir sin crear el reporte?"
        description="Lo que completaste y las fotos que agregaste se van a perder."
        onDiscard={guard.continuar}
        discardLabel="Descartar y salir"
      />
    </PageShell>
  );
};

export default NuevoReporte;
