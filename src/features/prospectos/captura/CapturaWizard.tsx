import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import PageShell from "@/components/layout/PageShell";
import { WizardCard } from "@/components/layout/StepRail";
import { useAuth } from "@/contexts/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import CapturaExito from "./CapturaExito";
import { CapturaFooterDesktop, CapturaFooterMobile, type CapturaFooterProps } from "./CapturaFooter";
import ResumenCliente from "./ResumenCliente";
import StepAdministrador from "./StepAdministrador";
import StepEdificio from "./StepEdificio";
import StepRevisar from "./StepRevisar";
import StepTipo from "./StepTipo";
import { CAMPOS_POR_PASO, CAPTURA_DEFAULTS, capturaSchema, tipoLabel, type BuildingType, type CapturaValues } from "./schema";
import { useGuardarProspecto } from "./useGuardarProspecto";

const PASO_EXITO = 5;

interface CapturaWizardProps {
  /** Lista de prospectos del rol actual ("Ver prospectos" al terminar). */
  listPath: string;
  /**
   * Unidades que se guardan cuando el tipo no es Condominio (el campo no se muestra).
   * Admin: 1. Vendedor: sin valor, que se guarda como 0. Se conserva la diferencia que ya existía.
   */
  unidadesNoCondominio?: number;
  /** Texto del aviso cuando falla el guardado. */
  errorDescription: string;
  /** Estado inicial para vistas previas y pruebas; la app no lo usa. */
  initial?: { step?: number; type?: BuildingType; values?: Partial<CapturaValues> };
}

/** Captura cliente: asistente de 4 pasos compartido por admin y vendedor. */
const CapturaWizard = ({ listPath, unidadesNoCondominio, errorDescription, initial }: CapturaWizardProps) => {
  const { toast } = useToast();
  const { userProfile } = useAuth();
  const isMobile = useIsMobile();
  const guardar = useGuardarProspecto();
  const [step, setStep] = useState(initial?.step ?? 1);
  const [type, setType] = useState<BuildingType | null>(initial?.type ?? null);
  const rootRef = useRef<HTMLFormElement>(null);
  const avance = useRef<ReturnType<typeof setTimeout>>();

  const form = useForm<CapturaValues>({
    resolver: zodResolver(capturaSchema),
    defaultValues: { ...CAPTURA_DEFAULTS, ...initial?.values, ...(initial?.type ? { buildingType: initial.type } : {}) },
  });
  const values = useWatch({ control: form.control });
  const saving = guardar.isPending;

  useEffect(() => () => clearTimeout(avance.current), []);

  const goTo = (next: number) => {
    clearTimeout(avance.current);
    setStep(next);
    rootRef.current?.closest("main")?.scrollTo({ top: 0 });
  };

  const pick = (t: BuildingType) => {
    form.setValue("buildingType", t);
    // Solo los condominios cargan unidades; al cambiar de tipo no queda un valor del tipo anterior.
    if (t !== "Condominio") form.setValue("units", unidadesNoCondominio);
    else if (type && type !== "Condominio") form.setValue("units", undefined);
    setType(t);
    clearTimeout(avance.current);
    avance.current = setTimeout(() => goTo(2), 450);
  };

  const onSubmit = (data: CapturaValues) =>
    guardar.mutate(data, {
      onSuccess: () => goTo(PASO_EXITO),
      onError: (error) => {
        if (import.meta.env.DEV) console.error("Error processing prospect:", error);
        toast({ title: "Error", description: errorDescription, variant: "destructive" });
      },
    });

  // Si al guardar aparece un error de un paso anterior, se vuelve a ese paso para corregirlo.
  const onInvalid = (errors: Record<string, unknown>) => {
    const paso = [2, 3].find((p) => CAMPOS_POR_PASO[p].some((campo) => campo in errors));
    if (paso) goTo(paso);
  };

  const primary = async () => {
    if (saving || step === PASO_EXITO) return;
    if (step === 1) {
      if (type) goTo(2);
      return;
    }
    if (step === 2 || step === 3) {
      if (await form.trigger(CAMPOS_POR_PASO[step])) goTo(step + 1);
      return;
    }
    await form.handleSubmit(onSubmit, onInvalid)();
  };

  const restart = () => {
    form.reset(CAPTURA_DEFAULTS);
    setType(null);
    goTo(1);
  };

  const tipo = tipoLabel(type);
  const showUnits = type === "Condominio";
  const terminado = step === PASO_EXITO;
  const steps = [
    { title: "Tipo de edificio", description: type ? tipo : "Elige una opción" },
    { title: "Administrador", description: values.adminName || "Nombre y correo" },
    { title: `Datos del ${tipo.toLowerCase()}`, description: values.communityName || "Dirección y contacto" },
    { title: "Revisar", description: "Confirma y guarda" },
  ];
  const heads: Record<number, [string, string]> = {
    1: ["Selecciona el tipo de edificio", "Elige una opción para cargar el formulario del cliente."],
    2: ["Administrador", "Quién recibe el presupuesto. Puedes sumar otros AT."],
    3: [`Datos del ${tipo.toLowerCase()}`, "Ubicación y contacto en el edificio."],
    4: ["Revisar", "Confirma los datos antes de guardar el cliente."],
  };
  const footer: CapturaFooterProps = {
    canBack: step > 1,
    onBack: () => goTo(step - 1),
    onPrimary: primary,
    primaryLabel: saving ? "Guardando..." : step === 4 ? "Guardar cliente" : "Siguiente",
    primaryDisabled: step === 1 && !type,
    saving,
  };

  return (
    <PageShell
      title="Captura cliente"
      description={
        <>
          Registra los datos del cliente para generar una cotización
          {userProfile?.nombre && <span className="text-foreground"> · Vendedor: {userProfile.nombre}</span>}
        </>
      }
    >
      <Form {...form}>
        <form
          ref={rootRef}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void primary();
          }}
          className={cn("grid items-start gap-5 max-md:pb-24", !terminado && "xl:grid-cols-[minmax(0,1fr)_320px]")}
        >
          <WizardCard
            steps={steps}
            current={Math.min(step, 4) - 1}
            allDone={terminado}
            onStepClick={(i) => goTo(i + 1)}
            footer={!isMobile && !terminado ? <CapturaFooterDesktop {...footer} /> : undefined}
            className="md:min-h-[600px]"
          >
            <div key={step} className="animate-enter">
              {!terminado && (
                <div className="mb-6 flex flex-col gap-1.5">
                  <h2 className="text-[22px] font-medium leading-[1.2] tracking-[-0.025em] text-foreground md:text-[26px]">{heads[step][0]}</h2>
                  <p className="text-pretty text-sm leading-5 text-muted-foreground">{heads[step][1]}</p>
                </div>
              )}
              {step === 1 && <StepTipo value={type} onPick={pick} />}
              {step === 2 && <StepAdministrador control={form.control} />}
              {step === 3 && <StepEdificio control={form.control} tipo={tipo} showUnits={showUnits} />}
              {step === 4 && <StepRevisar values={values} tipo={tipo} showUnits={showUnits} onEdit={goTo} />}
              {terminado && <CapturaExito communityName={values.communityName ?? ""} listPath={listPath} onRestart={restart} />}
            </div>
          </WizardCard>

          {!terminado && <ResumenCliente values={values} type={type} vendedor={userProfile?.nombre} className="sticky top-5 hidden xl:block" />}
        </form>
      </Form>

      {isMobile && !terminado && createPortal(<CapturaFooterMobile {...footer} />, document.body)}
    </PageShell>
  );
};

export default CapturaWizard;
