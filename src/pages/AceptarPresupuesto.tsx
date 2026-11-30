import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import ExitDialog from "@/components/layout/ExitDialog";
import { useExitGuard } from "@/components/layout/useExitGuard";
import FinalActionCard from "@/components/layout/FinalActionCard";
import PageShell from "@/components/layout/PageShell";
import PageState from "@/components/layout/PageState";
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
import InfoStrip from "@/features/presupuestos/components/InfoStrip";
import {
  emptyLegalData,
  emptyPersona,
  validarAceptacion,
  type CampoContrato,
  type ModoContrato,
} from "@/features/presupuestos/contrato";
import { useAceptarPresupuesto } from "@/features/presupuestos/hooks/useAceptarPresupuesto";
import { usePresupuestoVisible } from "@/features/presupuestos/hooks/usePresupuesto";
import { usePresupuestosScope } from "@/features/presupuestos/hooks/useRegistros";
import { datosPresupuesto, formatMonto } from "@/features/presupuestos/registro";
import type { DatosContrato, PersonaAdicional } from "@/utils/contractPdfGenerator";

const CAMPOS_COMUNIDAD_MANUAL = ["communityname", "communityrut", "communityemail", "communityaddress"] as const;

/** Aceptación de un presupuesto y creación de su contrato. */
const AceptarPresupuesto = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { base } = usePresupuestosScope();
  const { quote, isLoading } = usePresupuestoVisible(id);
  const { aceptar, isSubmitting } = useAceptarPresupuesto();

  const [contractMode, setContractMode] = useState<ModoContrato>("manual");
  const [manualContractFile, setManualContractFile] = useState<File | null>(null);
  const [legalData, setLegalData] = useState<DatosContrato>(emptyLegalData());
  const [intentado, setIntentado] = useState(false);
  const inicial = useRef<string>(JSON.stringify(legalData));

  // Los datos de la comunidad parten con lo que ya se sabe del cliente (se pueden corregir).
  const presupuestoId = quote?.presupuesto_id;
  useEffect(() => {
    if (!quote) return;
    setLegalData((prev) => {
      const next = {
        ...prev,
        communityname: prev.communityname || quote.communityname || "",
        communityaddress: prev.communityaddress || quote.buildingaddress || "",
        communityregion: prev.communityregion || quote.region || "",
      };
      inicial.current = JSON.stringify(next);
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al cargar el presupuesto
  }, [presupuestoId]);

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

  const tocado = !isSubmitting && (!!manualContractFile || JSON.stringify(legalData) !== inicial.current);
  const guard = useExitGuard(tocado);

  const detalle = `${base}/${id}`;
  const crumb = (nombre?: string) => ["Presupuestos y contratos", ...(nombre ? [nombre] : []), "Aceptar presupuesto"];

  if (isLoading) {
    return (
      <PageShell title="Aceptar presupuesto" onBack={() => navigate(detalle)} breadcrumb={crumb()}>
        <PageState variant="loading" title="Cargando presupuesto..." />
      </PageShell>
    );
  }

  if (!quote || quote.status !== "Enviado") {
    return (
      <PageShell title="Aceptar presupuesto" onBack={() => navigate(quote ? detalle : base)} breadcrumb={crumb(quote?.communityname)}>
        <PageState
          icon={FileText}
          title={quote ? "Este presupuesto ya fue aceptado" : "No se encontró el presupuesto"}
          description={quote ? "El seguimiento continúa en el contrato: firma, instalación y pagos." : undefined}
          action={
            <Button variant="outline" onClick={() => navigate(quote ? detalle : base)}>
              {quote ? "Ver el detalle" : "Volver a presupuestos y contratos"}
            </Button>
          }
        />
      </PageShell>
    );
  }

  const manual = contractMode === "manual";
  const datos = datosPresupuesto(quote);
  const comunidadOk = CAMPOS_COMUNIDAD_MANUAL.every((campo) => legalData[campo].trim());

  const handleSubmit = async () => {
    const error = validarAceptacion(contractMode, legalData, manualContractFile);
    if (error) {
      setIntentado(true);
      toast({ ...error, variant: "destructive" });
      return;
    }
    const ok = await aceptar({ quote, legalData, manualContractFile });
    // Ya aceptado, el seguimiento sigue en el detalle (firma del contrato).
    if (ok) navigate(detalle);
  };

  return (
    <PageShell
      fit={manual}
      title="Aceptar presupuesto"
      onBack={() => !isSubmitting && guard.salir(() => navigate(detalle))}
      backLabel="Volver al detalle"
      breadcrumb={crumb(quote.communityname)}
    >
      <InfoStrip
        items={[
          { label: "Comunidad", value: quote.communityname || "Sin nombre" },
          { label: "Presupuesto total", value: formatMonto(datos.total, datos.moneda) },
          { label: "Precio instalación", value: formatMonto(datos.instalacion, datos.moneda) },
          { label: "Años de contrato", value: datos.anos ? String(datos.anos) : "—" },
        ]}
      />

      <ContratoModoSection
        modo={contractMode}
        disabled={isSubmitting}
        onModoChange={(modo) => {
          setContractMode(modo);
          setIntentado(false);
        }}
      />

      {manual ? (
        <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-2 lg:grid-rows-[minmax(0,1fr)]">
          <ContratoComunidadCard legalData={legalData} onChange={handleChange} modo={contractMode} mostrarFaltantes={intentado} />
          <SectionCard icon={FileText} title="Documento del contrato" description="Obligatorio para confirmar" scroll>
            <ArchivoInput
              id="contrato-archivo"
              titulo="Subir el contrato"
              ayuda="Formatos aceptados: PDF, DOC, DOCX"
              archivo={manualContractFile}
              onChange={setManualContractFile}
              falta={intentado && !manualContractFile}
            />
          </SectionCard>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <ContratoComunidadCard legalData={legalData} onChange={handleChange} modo={contractMode} />
            <div className="flex flex-col gap-4">
              <ContratoRepresentanteCard legalData={legalData} onChange={handleChange} mostrarFaltantes={intentado} />
              <ContratoInstalacionCard legalData={legalData} onChange={handleChange} />
            </div>
            <div className="md:col-span-2 xl:col-span-1">
              <ContratoSociedadCard legalData={legalData} onChange={handleChange} />
            </div>
          </div>
          <ContratoPersonasCard personas={legalData.personasadicionales || []} onChange={handlePersonaChange} onAdd={addPersona} onRemove={removePersona} />
        </>
      )}

      <FinalActionCard
        title={manual ? `Confirma y sube el contrato de ${quote.communityname}` : `Crea el contrato de ${quote.communityname}`}
        checks={
          manual
            ? [
                { label: "Documento del contrato", ok: !!manualContractFile },
                { label: "Datos de la comunidad", ok: comunidadOk },
              ]
            : [
                { label: "Representante legal", ok: !!legalData.legalrepresentative.trim() },
                { label: "Datos de la comunidad", ok: true },
              ]
        }
        buttonLabel={manual ? "Confirmar y subir contrato" : "Crear contrato"}
        loadingLabel="Procesando..."
        loading={isSubmitting}
        onClick={handleSubmit}
      />

      <ExitDialog
        open={guard.abierto}
        onClose={guard.cancelar}
        title="¿Salir sin crear el contrato?"
        description={`Los datos que ingresaste para ${quote.communityname} se van a perder.`}
        onDiscard={guard.continuar}
        discardLabel="Descartar y salir"
      />
    </PageShell>
  );
};

export default AceptarPresupuesto;
