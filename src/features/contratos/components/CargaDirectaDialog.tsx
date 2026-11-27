import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { useAuth } from "@/contexts/AuthContext";
import { useCargaDirecta } from "../hooks/useCargaDirecta";
import { useVendedores, type Vendedor } from "../hooks/useVendedores";
import { cargaDirectaDefaults, cargaDirectaSchema, TIPOS_EDIFICIO, TIPO_EDIFICIO_LABEL, type CargaDirectaValues } from "../schema";
import { CampoArchivo, CampoNumero, CampoSelect, CampoSwitch, CampoTexto, Fila, Seccion } from "./CargaDirectaFields";

type CargaDirectaDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCompletado: () => void;
};

const OPCIONES_TIPO = TIPOS_EDIFICIO.map((tipo) => ({ value: tipo, label: TIPO_EDIFICIO_LABEL[tipo] }));
const OPCIONES_MONEDA = [
  { value: "Pesos", label: "Pesos (CLP)" },
  { value: "UF", label: "UF" },
];

export default function CargaDirectaDialog({ open, onOpenChange, onCompletado }: CargaDirectaDialogProps) {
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

  const cerrar = () => {
    form.reset(cargaDirectaDefaults(usuarioActual?.id ?? ""));
    setArchivoPresupuesto(null);
    setArchivoContrato(null);
    onOpenChange(false);
  };

  const cargaDirecta = useCargaDirecta(() => {
    cerrar();
    onCompletado();
  });

  const handleGuardar = (valores: CargaDirectaValues) => {
    const vendedor = vendedores.find((v) => v.id === valores.vendedor_id);
    if (!vendedor) {
      form.setError("vendedor_id", { message: "Requerido" });
      return;
    }
    cargaDirecta.mutate({ valores, vendedor, archivoPresupuesto, archivoContrato });
  };

  const handleOpenChange = (abierto: boolean) => {
    if (cargaDirecta.isPending) return; // no cerrar a mitad del guardado
    if (abierto) onOpenChange(true);
    else cerrar();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[720px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" aria-hidden="true" />
            Carga directa de cliente
          </DialogTitle>
          <DialogDescription>
            Para clientes cuyo presupuesto ya fue aceptado fuera del sistema. Crea el cliente, su presupuesto aceptado y
            el contrato en un solo paso; después solo queda controlar la firma y la instalación.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleGuardar)} className="space-y-6" noValidate>
            <Seccion titulo="Datos del edificio">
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
            </Seccion>

            <Seccion
              titulo="Presupuesto aceptado"
              descripcion="De estos valores salen el monto del renting y la cantidad de pagos al activar el cliente."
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
            </Seccion>

            <Seccion titulo="Contrato" descripcion="Datos de la comunidad que aparecen en el contrato y en los reportes.">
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
            </Seccion>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={cerrar} disabled={cargaDirecta.isPending}>
                Cancelar
              </Button>
              <Button type="submit" disabled={cargaDirecta.isPending}>
                {cargaDirecta.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
                {cargaDirecta.isPending ? "Guardando..." : "Cargar cliente"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
