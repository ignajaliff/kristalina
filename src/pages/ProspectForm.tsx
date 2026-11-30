import CapturaWizard from "@/features/prospectos/captura/CapturaWizard";

/** Captura cliente del administrador. Fuera de Condominio guarda 1 unidad, como antes del asistente. */
const ProspectForm = () => (
  <CapturaWizard
    listPath="/admin/clientes"
    unidadesNoCondominio={1}
    errorDescription="Ocurrió un error al guardar los datos del cliente. Por favor, intente nuevamente."
  />
);

export default ProspectForm;
