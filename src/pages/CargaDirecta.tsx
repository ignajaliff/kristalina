import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Calculator, FileSignature, Info, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import ActionBar from "@/components/layout/ActionBar";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import { useAuth } from "@/contexts/AuthContext";
import { CampoArchivo, CampoNumero, CampoSelect, CampoSwitch, CampoTexto, Fila } from "@/features/contratos/components/CargaDirectaFields";
import { useCargaDirecta } from "@/features/contratos/hooks/useCargaDirecta";
import { useVendedores, type Vendedor } from "@/features/contratos/hooks/useVendedores";
import { cargaDirectaDefaults, cargaDirectaSchema, TIPOS_EDIFICIO, TIPO_EDIFICIO_LABEL, type CargaDirectaValues } from "@/features/contratos/schema";

const LISTA = "/admin/accepted-quotes";

const OPCIONES_TIPO = TIPOS_EDIFICIO.map((tipo) => ({ value: tipo, label: TIPO_EDIFICIO_LABEL[tipo] }));
const OPCIONES_MONEDA = [
  { value: "Pesos", label: "Pesos (CLP)" },
  { value: "UF", label: "UF" },
];

/** Carga directa de cliente: cliente + presupuesto aceptado + contrato en un paso (reemplaza al popup). */
const CargaDirecta = () => {
  const navigate = useNavigate();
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

  const cargaDirecta = useCargaDirecta(() => navigate(LISTA));
  const pending = cargaDirecta.isPending;

  // No salir a mitad del guardado.
  const salir = () => {
    if (!pending) navigate(LISTA);
  };

  const handleGuardar = (valores: CargaDirectaValues) => {
    const vendedor = vendedores.find((v) => v.id === valores.vendedor_id);
    if (!vendedor) {
      form.setError("vendedor_id", { message: "Requerido" });
      return;
    }
    cargaDirecta.mutate({ valores, vendedor, archivoPresupuesto, archivoContrato });
  };

  return (
    <PageShell title="Gestión de contratos" description="Carga directa de cliente" className="space-y-4 md:p-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleGuardar)} className="space-y-4" noValidate>
          <ActionBar
            onBack={salir}
            title="Carga directa de cliente"
            subtitle="Cliente, presupuesto aceptado y contrato en un solo paso"
            actions={
              <>
                <Button type="button" variant="outline" onClick={salir} disabled={pending}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={pending} className="gap-2">
                  {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {pending ? "Guardando..." : "Cargar cliente"}
                </Button>
              </>
            }
          />

          <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-accent px-4 py-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <p className="text-sm text-foreground">
              Para clientes cuyo presupuesto ya fue aceptado fuera del sistema. Crea el cliente, su presupuesto aceptado y
              el contrato en un solo paso; después solo queda controlar la firma y la instalación.
            </p>
          </div>

          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
            <SectionCard icon={Building2} title="Datos del edificio" description="Comunidad, administración y vendedor" contentClassName="space-y-4 p-5">
              <Fila>
                <CampoSelect name="buildingtype" label="Tipo de edificio *" opciones={OPCIONES_TIPO} />
                <CampoTexto name="communityname" label="Nombre de la comunidad *" placeholder="Edificio Los Alpes" />
              </Fila>
              <Fila>
                <CampoTexto name="adminname" label="Administrador *" placeholder="Nombre completo" />
                <CampoTexto name="adminemail" label="Email del administrador *" type="email" placeholder="correo@ejemplo.com" />
              </Fila>
              <Fila>
                <CampoTexto name="managementcompany" label="Empresa administradora" placeholder="Nombre de la empresa" />
                <CampoTexto name="buildingaddress" label="Dirección" placeholder="Calle y número" />
              </Fila>
              <Fila>
                <CampoTexto name="comuna" label="Comuna" placeholder="Comuna" />
                <CampoTexto name="region" label="Región" placeholder="Región" />
              </Fila>
              <Fila>
                <CampoNumero name="units" label="Cantidad de unidades" step="1" />
                <CampoTexto name="nombre_portero" label="Contacto" placeholder="Nombre del contacto" />
              </Fila>
              <Fila>
                <CampoSelect
                  name="vendedor_id"
                  label="Vendedor *"
                  placeholder="Seleccionar vendedor"
                  opciones={vendedores.map((v) => ({ value: v.id, label: v.nombre }))}
                />
              </Fila>
              <CampoTexto name="notas" label="Notas" placeholder="Observaciones o notas adicionales" multilinea />
            </SectionCard>

            <div className="space-y-4">
              <SectionCard
                icon={Calculator}
                title="Presupuesto aceptado"
                description="De acá salen el monto del renting y la cantidad de pagos"
                contentClassName="space-y-4 p-5"
              >
                <Fila>
                  <CampoSelect name="moneda" label="Moneda *" opciones={OPCIONES_MONEDA} />
                  <CampoTexto name="fecha_aprobacion" label="Fecha de aceptación *" type="date" max={new Date().toLocaleDateString("en-CA")} />
                </Fila>
                <Fila>
                  <CampoNumero name="presupuesto_total_deptos" label="Presupuesto total deptos *" step="any" />
                  <CampoNumero name="descuento_porcentaje" label="Descuento %" step="any" />
                </Fila>
                <Fila>
                  <CampoNumero name="precio_instalacion" label="Precio instalación *" step="any" />
                  <CampoNumero name="anos_contrato" label="Años de contrato *" min={1} step="1" />
                </Fila>
                <Fila>
                  <CampoNumero name="matriz_principal" label="Matriz principal *" min={1} step="1" placeholder="1" />
                  <CampoNumero name="recirculacion" label="Recirculación *" min={1} step="1" placeholder="1" />
                </Fila>
                <CampoSwitch name="torre_enfriamiento" label="Torre de enfriamiento" />
                <CampoArchivo
                  id="carga-directa-presupuesto"
                  label="Archivo del presupuesto (opcional)"
                  ayuda="PDF, DOC o DOCX. Sin archivo, el presupuesto se genera desde la plantilla del sistema."
                  onChange={setArchivoPresupuesto}
                />
              </SectionCard>

              <SectionCard
                icon={FileSignature}
                title="Contrato"
                description="Datos de la comunidad que aparecen en el contrato y en los reportes"
                contentClassName="space-y-4 p-5"
              >
                <Fila>
                  <CampoTexto name="communityrut" label="RUT de la comunidad *" placeholder="12.345.678-9" />
                  <CampoTexto name="communityemail" label="Email de la comunidad *" type="email" placeholder="comunidad@email.com" />
                </Fila>
                <CampoArchivo
                  id="carga-directa-contrato"
                  label="Archivo del contrato (opcional)"
                  ayuda="PDF, DOC o DOCX. Queda como “Contrato no firmado” hasta que marques la firma."
                  onChange={setArchivoContrato}
                />
              </SectionCard>
            </div>
          </div>
        </form>
      </Form>
    </PageShell>
  );
};

export default CargaDirecta;
