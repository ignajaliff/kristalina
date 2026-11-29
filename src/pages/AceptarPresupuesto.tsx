import { useCallback, useState, type ReactNode } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { CheckCircle, FileSignature, FileText, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import ActionBar from "@/components/layout/ActionBar";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import ArchivoInput from "@/features/presupuestos/components/ArchivoInput";
import {
  ContratoComunidadCard,
  ContratoInstalacionCard,
  ContratoRepresentanteCard,
  ContratoSociedadCard,
} from "@/features/presupuestos/components/ContratoFormSections";
import ContratoModoSection from "@/features/presupuestos/components/ContratoModoSection";
import ContratoPersonasCard from "@/features/presupuestos/components/ContratoPersonasCard";
import ResumenPresupuestoStrip from "@/features/presupuestos/components/ResumenPresupuestoStrip";
import {
  emptyLegalData,
  emptyPersona,
  validarAceptacion,
  type CampoContrato,
  type ModoContrato,
} from "@/features/presupuestos/contrato";
import { useAceptarPresupuesto } from "@/features/presupuestos/hooks/useAceptarPresupuesto";
import { usePresupuestoVisible } from "@/features/presupuestos/hooks/usePresupuesto";
import { basePresupuestos } from "@/features/presupuestos/quote";
import type { DatosContrato, PersonaAdicional } from "@/utils/contractPdfGenerator";

/** Aceptación de un presupuesto y creación de su contrato (reemplaza al popup). */
const AceptarPresupuesto = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const lista = basePresupuestos(useLocation().pathname);
  const { quote, isLoading } = usePresupuestoVisible(id);
  const { aceptar, isSubmitting } = useAceptarPresupuesto();

  const [contractMode, setContractMode] = useState<ModoContrato>("auto");
  const [manualContractFile, setManualContractFile] = useState<File | null>(null);
  const [legalData, setLegalData] = useState<DatosContrato>(emptyLegalData());

  const handleChange = useCallback((field: CampoContrato, value: string) => {
    setLegalData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handlePersonaChange = useCallback((index: number, field: keyof PersonaAdicional, value: string) => {
    setLegalData((prev) => {
      const personas = [...(prev.personasadicionales || [])];
      personas[index] = { ...personas[index], [field]: value };
      return { ...prev, personasadicionales: personas };
    });
  }, []);

  const addPersona = useCallback(() => {
    setLegalData((prev) => ({ ...prev, personasadicionales: [...(prev.personasadicionales || []), emptyPersona()] }));
  }, []);

  const removePersona = useCallback((index: number) => {
    setLegalData((prev) => ({
      ...prev,
      personasadicionales: (prev.personasadicionales || []).filter((_, i) => i !== index),
    }));
  }, []);

  const shell = (children: ReactNode) => (
    <PageShell title="Presupuestos enviados" description="Aceptar presupuesto" className="space-y-4 md:p-6">{children}</PageShell>
  );

  if (isLoading) {
    return shell(
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Cargando presupuesto...
      </div>
    );
  }

  if (!quote || quote.status !== "Enviado") {
    return shell(
      <div className="py-20 text-center">
        <p className="text-sm text-muted-foreground">
          {quote ? "Este presupuesto ya fue aceptado." : "No se encontró el presupuesto."}
        </p>
        <Button variant="outline" className="mt-4" onClick={() => navigate(lista)}>Volver a presupuestos</Button>
      </div>
    );
  }

  const handleSubmit = async () => {
    const error = validarAceptacion(contractMode, legalData, manualContractFile);
    if (error) {
      toast({ ...error, variant: "destructive" });
      return;
    }
    const ok = await aceptar({ quote, legalData, manualContractFile });
    if (ok) navigate(lista);
  };

  const manual = contractMode === "manual";

  return shell(
    <>
      <ActionBar
        onBack={() => navigate(lista)}
        title="Aceptar presupuesto"
        subtitle={quote.communityname}
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => navigate(lista)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="button" onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
              {isSubmitting ? "Procesando..." : manual ? "Confirmar y subir contrato" : "Crear contrato"}
            </Button>
          </>
        }
      />

      <ResumenPresupuestoStrip quote={quote} />

      <SectionCard icon={FileSignature} title="Tipo de contrato" description="Cómo se arma el contrato de este presupuesto" contentClassName="p-4">
        <ContratoModoSection modo={contractMode} onModoChange={setContractMode} />
      </SectionCard>

      {manual ? (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          <ContratoComunidadCard legalData={legalData} onChange={handleChange} modo={contractMode} />
          <SectionCard icon={FileText} title="Documento del contrato" description="Obligatorio para confirmar">
            <ArchivoInput
              id="contrato-archivo"
              titulo="Subir el contrato"
              ayuda="Formatos aceptados: PDF, DOC, DOCX"
              archivo={manualContractFile}
              onChange={setManualContractFile}
            />
          </SectionCard>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <ContratoComunidadCard legalData={legalData} onChange={handleChange} modo={contractMode} />
            <div className="flex flex-col gap-4">
              <ContratoRepresentanteCard legalData={legalData} onChange={handleChange} />
              <ContratoInstalacionCard legalData={legalData} onChange={handleChange} />
            </div>
            <div className="md:col-span-2 xl:col-span-1">
              <ContratoSociedadCard legalData={legalData} onChange={handleChange} />
            </div>
          </div>
          <ContratoPersonasCard
            personas={legalData.personasadicionales || []}
            onChange={handlePersonaChange}
            onAdd={addPersona}
            onRemove={removePersona}
          />
        </>
      )}
    </>
  );
};

export default AceptarPresupuesto;
