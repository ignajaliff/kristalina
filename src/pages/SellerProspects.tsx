import CapturaWizard from "@/features/prospectos/captura/CapturaWizard";

/** Captura cliente del vendedor. Fuera de Condominio no carga unidades (se guardan en 0), como antes del asistente. */
const SellerProspects = () => (
  <CapturaWizard listPath="/seller/clientes" errorDescription="Ocurrió un error al guardar los datos del cliente." />
);

export default SellerProspects;
