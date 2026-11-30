import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import type { CapturaValues } from "./schema";

/**
 * Alta de un prospecto desde Captura cliente. Guarda exactamente lo mismo que el formulario
 * anterior de admin y vendedor: mismos campos, estado inicial "Primer Contacto" y vendedor = usuario actual.
 */
export const useGuardarProspecto = () => {
  const { userProfile } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CapturaValues) => {
      const additionalATs = data.additionalATs || [];

      const supabaseData = {
        adminname: data.adminName,
        adminemail: data.adminEmail,
        managementcompany: data.managementCompany || null,
        additional_at: additionalATs,
        communityname: data.communityName,
        buildingaddress: data.buildingAddress || null,
        comuna: data.comuna || null,
        region: data.region || null,
        buildingtype: data.buildingType,
        units: data.units || 0,
        vendedor_id: userProfile?.id || null,
        vendedor: userProfile?.nombre || null,
        estado_contacto: "Primer Contacto",
        nombre_portero: data.nombrePortero || null,
        notas: data.notas || null,
      };

      const { error: supabaseError } = await supabase
        .from('prospectos')
        .insert([supabaseData])
        .select()
        .single();

      if (supabaseError) {
        if (import.meta.env.DEV) console.error("Error saving to Supabase:", supabaseError);
        throw new Error("Error al guardar en la base de datos");
      }
    },
    // La lista de prospectos se vuelve a pedir la próxima vez que se abre.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["prospectos"] }),
  });
};
