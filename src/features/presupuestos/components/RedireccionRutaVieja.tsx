import { Navigate, useParams } from "react-router-dom";

/**
 * Redirige una ruta anterior con `:id` (`quotes/:id`, `accepted-quotes/:id/editar`…) a su
 * lugar en "Presupuestos y contratos". El detalle acepta tanto el id del presupuesto como
 * el del contrato (que usaba "Modificar estados").
 */
const RedireccionRutaVieja = ({ base, sufijo = "" }: { base: string; sufijo?: string }) => {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={`${base}/${id}${sufijo}`} replace />;
};

export default RedireccionRutaVieja;
