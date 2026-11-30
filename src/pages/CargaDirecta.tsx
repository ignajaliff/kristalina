import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Building2, Calculator, FileSignature, Info } from "lucide-react";
import { Form } from "@/components/ui/form";
import ExitDialog from "@/components/layout/ExitDialog";
import { useExitGuard } from "@/components/layout/useExitGuard";
import FinalActionCard from "@/components/layout/FinalActionCard";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import { useAuth } from "@/contexts/AuthContext";
import { CampoArchivo, CampoNumero, CampoSegmento, CampoSelect, CampoSwitch, CampoTexto, Fila } from "@/features/contratos/components/CargaDirectaFields";
import { useCargaDirecta } from "@/features/contratos/hooks/useCargaDirecta";
import { useVendedores, type Vendedor } from "@/features/contratos/hooks/useVendedores";
import { cargaDirectaDefaults, cargaDirectaSchema, TIPOS_EDIFICIO, TIPO_EDIFICIO_LABEL, type CargaDirectaValues } from "@/features/contratos/schema";

const LISTA = "/admin/presupuestos";

const OPCIONES_TIPO = TIPOS_EDIFICIO.map((tipo) => ({ value: tipo, label: TIPO_EDIFICIO_LABEL[tipo] }));
const OPCIONES_MONEDA = [
  { value: "Pesos", label: "Pesos (CLP)" },
  { value: "UF", label: "UF" },
];

const lleno = (valor: unknown) => (typeof valor === "number" ? !Number.isNaN(valor) : !!String(valor ?? "").trim());

/** Carga directa de cliente: cliente + presupuesto aceptado + contrato en un paso. */
const CargaDirecta = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { userProfile } = useAuth();
  const { data: vendedoresCargados } = useVendedores();
  const [archivoPresupuesto, setArchivoPresupuesto] = useState<File | null>(null);
  const [archivoContrato, setArchivoContrato] = useState<File | null>(null);

  const usuarioActual: Vendedor | null = userProfile ? { id: userProfile.id, nombre: userProfile.nombre } : null;
  // Si la lista no carga, al menos se puede asignar el cliente a quien lo está cargando.
  const vendedores: Vendedor[] = vendedoresCargados?.length ? vendedoresCargados : usuarioActual ? [usuarioActual] : [];

  const form = useForm<CargaDirectaValues>({
    resolver: zodResolver(cargaDirectaSchema),
    defaultValues: cargaDirectaDefaults(usuarioActual?.id ?? ""),
  });
  const v = useWatch({ control: form.control });

  const cargaDirecta = useCargaDirecta(() => {
    queryClient.invalidateQueries({ queryKey: ["presupuestos"] });
    navigate(LISTA);
  });
  const pending = cargaDirecta.isPending;

  const tocado = !pending && (form.formState.isDirty || !!archivoPresupuesto || !!archivoContrato);
  const guard = useExitGuard(tocado);

  const handleGuardar = (valores: CargaDirectaValues) => {
    const vendedor = vendedores.find((x) => x.id === valores.vendedor_id);
    if (!vendedor) {
      form.setError("vendedor_id", { message: "Requerido" });
      return;
    }
    cargaDirecta.mutate({ valores, vendedor, archivoPresupuesto, archivoContrato });
  };

  const checks = [
    { label: "Edificio", ok: [v.communityname, v.adminname, v.adminemail, v.vendedor_id].every(lleno) },
    { label: "Presupuesto", ok: [v.fecha_aprobacion, v.presupuesto_total_deptos, v.precio_instalacion, v.anos_contrato, v.matriz_principal, v.recirculacion].every(lleno) },
    { label: "Contrato", ok: [v.communityrut, v.communityemail].every(lleno) },
  ];

  return (
    <PageShell
      fit
      title="Carga directa de cliente"
      onBack={() => !pending && guard.salir(() => navigate(LISTA))}
      backLabel="Volver a presupuestos y contratos"
      breadcrumb={["Presupuestos y contratos", "Carga directa"]}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleGuardar)} className="flex flex-col gap-4 lg:min-h-0 lg:flex-1" noValidate>
          <div className="flex shrink-0 items-start gap-3 rounded-2xl bg-accent px-4 py-3 shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.18)]">
            <Info className="mt-0.5 h-[17px] w-[17px] shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
            <p className="text-pretty text-sm leading-5 text-foreground">
              Para clientes cuyo presupuesto ya fue aceptado fuera del sistema. Crea el cliente, su presupuesto aceptado y
              el contrato en un solo paso; después solo queda controlar la firma y la instalación.
            </p>
          </div>

          <div className="grid gap-4 lg:min-h-0 lg:flex-1 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1.15fr)_minmax(0,.8fr)] xl:grid-rows-[minmax(0,1fr)]">
            <SectionCard icon={Building2} title="Datos del edificio" description="Comunidad, administración y vendedor" scroll contentClassName="space-y-2.5 pb-1">
              <Fila>
                <CampoSelect name="buildingtype" label="Tipo de edificio *" opciones={OPCIONES_TIPO} />
                <CampoTexto name="communityname" label="Nombre de la comunidad *" placeholder="Edificio Los Alpes" />
                <CampoTexto name="adminname" label="Administrador *" placeholder="Nombre completo" />
                <CampoTexto name="adminemail" label="Email del administrador *" type="email" placeholder="correo@ejemplo.com" />
                <CampoTexto name="managementcompany" label="Empresa administradora" placeholder="Nombre de la empresa" />
                <CampoTexto name="buildingaddress" label="Dirección" placeholder="Calle y número" />
                <CampoTexto name="comuna" label="Comuna" placeholder="Comuna" />
                <CampoTexto name="region" label="Región" placeholder="Región" />
                <CampoNumero name="units" label="Cantidad de unidades" step="1" />
                <CampoTexto name="nombre_portero" label="Contacto" placeholder="Nombre del contacto" />
              </Fila>
              <CampoSelect
                name="vendedor_id"
                label="Vendedor *"
                placeholder="Seleccionar vendedor"
                opciones={vendedores.map((x) => ({ value: x.id, label: x.nombre }))}
              />
              <CampoTexto name="notas" label="Notas" placeholder="Observaciones o notas adicionales" multilinea />
            </SectionCard>

            <SectionCard icon={Calculator} title="Presupuesto aceptado" description="De acá salen el monto del renting y la cantidad de pagos" scroll contentClassName="space-y-2.5 pb-1">
              <Fila>
                <CampoSegmento name="moneda" label="Moneda *" opciones={OPCIONES_MONEDA} />
                <CampoTexto name="fecha_aprobacion" label="Fecha de aceptación *" type="date" max={new Date().toLocaleDateString("en-CA")} />
                <CampoNumero name="presupuesto_total_deptos" label="Presupuesto total deptos *" step="any" />
                <CampoNumero name="descuento_porcentaje" label="Descuento %" step="any" />
                <CampoNumero name="precio_instalacion" label="Precio instalación *" step="any" />
                <CampoNumero name="anos_contrato" label="Años de contrato *" min={1} step="1" />
                <CampoNumero name="matriz_principal" label="Matriz principal *" min={1} step="1" placeholder="1" />
                <CampoNumero name="recirculacion" label="Recirculación *" min={1} step="1" placeholder="1" />
              </Fila>
              <CampoSwitch name="torre_enfriamiento" label="Torre de enfriamiento" />
              <CampoArchivo
                id="carga-directa-presupuesto"
                label="Archivo del presupuesto (opcional)"
                ayuda="PDF, DOC o DOCX. Sin archivo, se usa la plantilla del sistema"
                archivo={archivoPresupuesto}
                onChange={setArchivoPresupuesto}
              />
            </SectionCard>

            <SectionCard icon={FileSignature} title="Contrato" description="Datos de la comunidad en el contrato y los reportes" scroll contentClassName="space-y-2.5 pb-1">
              <CampoTexto name="communityrut" label="RUT de la comunidad *" placeholder="12.345.678-9" />
              <CampoTexto name="communityemail" label="Email de la comunidad *" type="email" placeholder="comunidad@email.com" />
              <CampoArchivo
                id="carga-directa-contrato"
                label="Archivo del contrato (opcional)"
                ayuda="PDF, DOC o DOCX"
                archivo={archivoContrato}
                onChange={setArchivoContrato}
              />
              <p className="text-[12.5px] leading-[17px] text-muted-foreground">Queda «Contrato no firmado» hasta que marques la firma.</p>
            </SectionCard>
          </div>

          <FinalActionCard
            title={v.communityname?.trim() ? `Cargar ${v.communityname.trim()}` : "Cliente, presupuesto aceptado y contrato en un solo paso"}
            checks={checks}
            buttonLabel="Cargar cliente"
            loadingLabel="Guardando..."
            loading={pending}
          />
        </form>
      </Form>

      <ExitDialog
        open={guard.abierto}
        onClose={guard.cancelar}
        title="¿Salir sin cargar el cliente?"
        description="Los datos que ingresaste se van a perder."
        onDiscard={guard.continuar}
        discardLabel="Descartar y salir"
      />
    </PageShell>
  );
};

export default CargaDirecta;
