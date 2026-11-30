import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Building2, ClipboardCheck, DollarSign, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ExitDialog from "@/components/layout/ExitDialog";
import { useExitGuard } from "@/components/layout/useExitGuard";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
import StatusPill from "@/components/layout/StatusPill";
import UnsavedBar from "@/components/layout/UnsavedBar";
import EdificioInfoTab from "@/features/edificios/components/EdificioInfoTab";
import EdificioPagosTab from "@/features/edificios/components/EdificioPagosTab";
import EdificioReportesTab from "@/features/edificios/components/EdificioReportesTab";
import { estadoActualEdificio, estadoInfo } from "@/features/edificios/estadoActual";
import { useEdificio, type Edificio } from "@/features/edificios/hooks/useEdificio";
import { useEdificioInfoForm } from "@/features/edificios/hooks/useEdificioInfoForm";

const LISTA = "/admin/edificios";
const BREADCRUMB = ["Gestión de edificios", "Detalle del edificio"];
const TABS = [
  { value: "informacion", label: "Información", icon: Info },
  { value: "pagos", label: "Historial de pagos", icon: DollarSign },
  { value: "reportes", label: "Reportes", icon: ClipboardCheck },
] as const;

const EdificioDetalle = ({ item }: { item: Edificio }) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const form = useEdificioInfoForm(item);
  const guard = useExitGuard(form.dirty);

  // La pestaña activa vive en la URL (?tab=pagos) para volver a ella desde las subpáginas.
  const tabParam = searchParams.get("tab") ?? "";
  const tab = TABS.some((t) => t.value === tabParam) ? tabParam : "informacion";

  const nombre = item.communityname || "Sin nombre";
  const estadoActual = estadoActualEdificio(item);
  const estado = estadoInfo(estadoActual);
  // Salir del detalle (a la lista o a una subpágina) pasa por el aviso de cambios sin guardar.
  const irA = (to: string) => guard.salir(() => navigate(to));

  return (
    <Tabs
      value={tab}
      onValueChange={(v) => setSearchParams(v === "informacion" ? {} : { tab: v }, { replace: true })}
      className="flex min-h-0 flex-1 flex-col"
    >
      <PageShell
        fit={tab === "pagos"}
        title={nombre}
        onBack={() => irA(LISTA)}
        backLabel="Volver a edificios"
        breadcrumb={BREADCRUMB}
        mobileTitle={nombre}
        status={<StatusPill tone={estado.tone} dot size="md">{estado.label}</StatusPill>}
        actions={
          <TabsList className="h-12 max-w-[calc(100vw-2rem)] justify-start overflow-x-auto rounded-2xl md:max-w-none">
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value} className="h-10 gap-[7px] rounded-xl px-3 text-sm sm:px-3.5">
                <t.icon className="hidden h-[15px] w-[15px] sm:block" strokeWidth={2} />
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        }
      >
        <TabsContent value="informacion" className="mt-0">
          <EdificioInfoTab item={item} form={form} />
        </TabsContent>
        <TabsContent value="pagos" className="mt-0 flex flex-col gap-4 data-[state=inactive]:hidden lg:min-h-0 lg:flex-1">
          <EdificioPagosTab item={item} estadoActual={estadoActual} onNavigate={irA} />
        </TabsContent>
        <TabsContent value="reportes" className="mt-0">
          <EdificioReportesTab item={item} onNavigate={irA} />
        </TabsContent>
      </PageShell>

      {/* Los cambios de Información se conservan al cambiar de pestaña; la barra solo se muestra ahí. */}
      <UnsavedBar show={form.dirty && tab === "informacion"} onSave={form.guardar} saving={form.saving} />
      <ExitDialog
        open={guard.abierto}
        onClose={guard.cancelar}
        description={`Cambiaste los datos de ${nombre} y todavía no se guardaron.`}
        saving={form.saving}
        onSave={async () => {
          if (await form.guardar()) guard.continuar();
        }}
        onDiscard={guard.continuar}
      />
    </Tabs>
  );
};

/** Detalle del edificio: Información, Historial de pagos y Reportes (pestaña en `?tab=`). */
const EdificioDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: item, isLoading } = useEdificio(id);

  if (isLoading || !item) {
    return (
      <PageShell title={isLoading ? "Edificio" : "Edificio no encontrado"} onBack={() => navigate(LISTA)} backLabel="Volver a edificios" breadcrumb={BREADCRUMB}>
        {isLoading ? (
          <PageState variant="loading" title="Cargando edificio..." />
        ) : (
          <PageState
            icon={Building2}
            title="Edificio no encontrado"
            description="Puede que se haya eliminado o que el enlace esté incompleto."
            action={<Button variant="outline" onClick={() => navigate(LISTA)}>Volver a edificios</Button>}
          />
        )}
      </PageShell>
    );
  }

  // `key`: al abrir otro edificio se reinicia el formulario de Información.
  return <EdificioDetalle key={item.id} item={item} />;
};

export default EdificioDetail;
