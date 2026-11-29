import { useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ClipboardCheck, Images, Loader2, Mail, NotebookPen, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import ActionBar from "@/components/layout/ActionBar";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import ImagesPicker from "@/features/edificios/components/ImagesPicker";
import {
  ReporteCierreFields,
  ReporteEnvioEmail,
  ReporteEvaluacionFields,
  ReporteMantenimientoFields,
} from "@/features/edificios/components/ReporteFormSections";
import { useEdificio } from "@/features/edificios/hooks/useEdificio";
import { REPORTE_FORM_INICIAL, crearReporte, type ReporteFormValues } from "@/features/edificios/reportes/crearReporte";
import { enviarReporteEnSegundoPlano } from "@/features/edificios/reportes/emailStatusStore";

/** Creación de un reporte del edificio, con fotos y PDF (reemplaza al popup "Nuevo reporte"). */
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

  const set = <K extends keyof ReporteFormValues>(field: K, value: ReporteFormValues[K]) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const volverUrl = `/admin/edificios/${id}?tab=reportes`;
  const shell = (children: ReactNode) => (
    <PageShell title={item?.communityname || "Edificio"} description="Nuevo reporte" className="space-y-4 md:p-6">
      {children}
    </PageShell>
  );

  if (isLoading) {
    return shell(
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Cargando edificio...
      </div>
    );
  }

  if (!item) {
    return shell(
      <div className="py-20 text-center">
        <p className="text-sm text-muted-foreground">Edificio no encontrado.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate("/admin/edificios")}>Volver</Button>
      </div>
    );
  }

  const handleCreateReport = async () => {
    if (!form.efectividad || !form.condicionGeneral) {
      toast.error("Completa los campos obligatorios");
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
      console.error(err);
      toast.error("Error al crear el reporte");
    } finally {
      setIsCreating(false);
    }
  };

  return shell(
    <>
      <ActionBar
        onBack={() => navigate(volverUrl)}
        title="Nuevo reporte"
        subtitle={item.communityname}
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => navigate(volverUrl)} disabled={isCreating}>
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleCreateReport}
              disabled={!form.efectividad || !form.condicionGeneral || isCreating}
              className="gap-2"
            >
              {isCreating && <Loader2 className="h-4 w-4 animate-spin" />}
              {isCreating ? "Creando..." : "Crear reporte"}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
            <SectionCard icon={ClipboardCheck} title="Evaluación" description="Efectividad y condición general">
              <ReporteEvaluacionFields form={form} set={set} />
            </SectionCard>
            <SectionCard icon={Wrench} title="Mantenimiento" description="Necesidad y próxima fecha">
              <ReporteMantenimientoFields form={form} set={set} />
            </SectionCard>
          </div>
          <SectionCard icon={NotebookPen} title="Observaciones y conclusión" description="Cierre del reporte">
            <ReporteCierreFields form={form} set={set} />
          </SectionCard>
        </div>

        <div className="space-y-4">
          <SectionCard icon={Images} title="Imágenes del reporte" description="Opcional · se comprimen automáticamente">
            <ImagesPicker files={images} onChange={setImages} />
          </SectionCard>
          <SectionCard icon={Mail} title="Envío por email" description="Se envía con el PDF adjunto">
            <ReporteEnvioEmail item={item} enviarEmail={enviarEmail} onChange={setEnviarEmail} />
          </SectionCard>
        </div>
      </div>
    </>
  );
};

export default NuevoReporte;
