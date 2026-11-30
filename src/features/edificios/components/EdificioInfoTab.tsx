import type { Edificio } from "../hooks/useEdificio";
import type { EdificioInfoForm } from "../hooks/useEdificioInfoForm";
import EdificioClienteCard from "./EdificioClienteCard";
import EdificioContactosCard from "./EdificioContactosCard";
import EdificioPresupuestoCard from "./EdificioPresupuestoCard";

interface EdificioInfoTabProps {
  item: Edificio;
  form: EdificioInfoForm;
}

/** Pestaña Información: tarjetas apiladas a lo ancho (cliente, contactos, presupuesto y contrato). */
const EdificioInfoTab = ({ item, form }: EdificioInfoTabProps) => (
  // El margen inferior deja lugar a la barra "Cambios sin guardar".
  <div className="space-y-4 pb-16">
    <EdificioClienteCard form={form} vendedor={(item as { user_roles?: { nombre?: string } | null }).user_roles?.nombre ?? null} />
    <EdificioContactosCard form={form} edificioId={item.id} />
    <EdificioPresupuestoCard item={item} form={form} />
  </div>
);

export default EdificioInfoTab;
