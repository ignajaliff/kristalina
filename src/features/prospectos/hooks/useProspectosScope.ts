import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

/**
 * Las páginas de prospectos sirven a admin y vendedor. El vendedor solo ve los
 * suyos (`vendedor_id`) y navega bajo `/seller/clientes`.
 */
export const useProspectosScope = () => {
  const { pathname } = useLocation();
  const { userProfile } = useAuth();
  const isSeller = pathname.startsWith("/seller");
  return {
    isSeller,
    base: isSeller ? "/seller/clientes" : "/admin/clientes",
    /** undefined = sin filtro (admin); null = vendedor todavía sin perfil cargado. */
    vendedorId: isSeller ? userProfile?.id ?? null : undefined,
  };
};
