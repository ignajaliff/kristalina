import { useEffect, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import ActionBar from "@/components/layout/ActionBar";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import { fieldErrorClass, fieldLabelClass } from "@/components/layout/styles";
import GestionPageState from "@/features/pagos/components/GestionPageState";
import GestionResumen from "@/features/pagos/components/GestionResumen";
import { GESTION_QUERY_KEY, useGestionPagos } from "@/features/pagos/hooks/useGestionPagos";
import { editarGestionSchema, type EditarGestionValues } from "@/features/pagos/schema";

const LISTA = "/admin/gestion";

/** Edición de la fecha de pago de un edificio en gestión (reemplaza al popup "Editar edificio"). */
const EditarGestion = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: item, isLoading } = useGestionPagos(id);

  const form = useForm<EditarGestionValues>({
    resolver: zodResolver(editarGestionSchema),
    defaultValues: { fechapago: "" },
  });

  useEffect(() => {
    if (item) form.reset({ fechapago: (item.fechapago || "").split("T")[0] });
  }, [item, form]);

  const actualizar = useMutation({
    mutationFn: async (data: EditarGestionValues) => {
      const { error } = await supabase
        .from("gestion")
        .update({ fechapago: data.fechapago, updated_at: new Date().toISOString() })
        .eq("id", id!);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Edificio actualizado", description: "El edificio ha sido actualizado exitosamente." });
      queryClient.invalidateQueries({ queryKey: GESTION_QUERY_KEY });
      navigate(LISTA);
    },
    onError: (error) => {
      if (import.meta.env.DEV) console.error("Error updating gestion item:", error);
      toast({ title: "Error", description: "No se pudo actualizar el edificio. Inténtalo de nuevo.", variant: "destructive" });
    },
  });

  const volver = () => navigate(LISTA);
  const shell = (children: ReactNode) => (
    <PageShell title="Gestión de pagos" description="Editar edificio" className="space-y-4 md:p-6">{children}</PageShell>
  );

  if (isLoading || !item) return shell(<GestionPageState loading={isLoading} onBack={volver} />);

  const isSubmitting = actualizar.isPending;

  return shell(
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => actualizar.mutate(data))} className="space-y-4">
        <ActionBar
          onBack={volver}
          title="Editar edificio"
          subtitle={item.communityname || "Sin nombre"}
          actions={
            <>
              <Button type="button" variant="outline" onClick={volver} disabled={isSubmitting}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting} className="gap-2">
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSubmitting ? "Actualizando..." : "Guardar cambios"}
              </Button>
            </>
          }
        />

        <GestionResumen
          items={[
            { label: "Comunidad", value: item.communityname || "N/A" },
            { label: "Administrador", value: item.adminname || "N/A" },
            { label: "Dirección", value: item.buildingaddress || "N/A" },
          ]}
        />

        <SectionCard icon={CalendarDays} title="Fecha de pago" description="Próxima fecha de pago del edificio">
          <FormField
            control={form.control}
            name="fechapago"
            render={({ field }) => (
              <FormItem className="max-w-xs space-y-1.5">
                <FormLabel className={fieldLabelClass}>Fecha de pago</FormLabel>
                <FormControl>
                  <Input className="h-9" type="date" {...field} />
                </FormControl>
                <FormMessage className={fieldErrorClass} />
              </FormItem>
            )}
          />
        </SectionCard>
      </form>
    </Form>
  );
};

export default EditarGestion;
