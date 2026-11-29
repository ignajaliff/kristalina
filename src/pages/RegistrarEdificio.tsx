import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Building2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ActionBar from "@/components/layout/ActionBar";
import PageShell from "@/components/layout/PageShell";
import SectionCard from "@/components/layout/SectionCard";
import { fieldErrorClass, fieldLabelClass } from "@/components/layout/styles";
import { GESTION_QUERY_KEY } from "@/features/pagos/hooks/useGestionPagos";
import { ESTADOS_PAGO_GESTION, registrarEdificioSchema, type RegistrarEdificioValues } from "@/features/pagos/schema";

const LISTA = "/admin/gestion";

/** Alta manual de un edificio en Gestión de pagos (reemplaza al popup "Agregar nuevo edificio"). */
const RegistrarEdificio = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<RegistrarEdificioValues>({
    resolver: zodResolver(registrarEdificioSchema),
    defaultValues: { mesrenting: 1, fechapago: "", estadopago: "No en fecha" },
  });

  const registrar = useMutation({
    mutationFn: async (data: RegistrarEdificioValues) => {
      const { error } = await supabase
        .from("gestion")
        .insert([{ mesrenting: data.mesrenting, fechapago: data.fechapago, estadopago: data.estadopago }]);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Edificio agregado", description: "El edificio ha sido agregado exitosamente." });
      queryClient.invalidateQueries({ queryKey: GESTION_QUERY_KEY });
      navigate(LISTA);
    },
    onError: (error) => {
      if (import.meta.env.DEV) console.error("Error adding gestion item:", error);
      toast({ title: "Error", description: "No se pudo agregar el edificio. Inténtalo de nuevo.", variant: "destructive" });
    },
  });

  const volver = () => navigate(LISTA);
  const isSubmitting = registrar.isPending;

  return (
    <PageShell title="Gestión de pagos" description="Registrar edificio" className="space-y-4 md:p-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit((data) => registrar.mutate(data))} className="space-y-4">
          <ActionBar
            onBack={volver}
            title="Registrar edificio"
            subtitle="Alta manual en gestión de pagos"
            actions={
              <>
                <Button type="button" variant="outline" onClick={volver} disabled={isSubmitting}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting} className="gap-2">
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isSubmitting ? "Agregando..." : "Agregar edificio"}
                </Button>
              </>
            }
          />

          <SectionCard icon={Building2} title="Datos del pago" description="Mes de renting, fecha y estado inicial">
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="mesrenting"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className={fieldLabelClass}>Mes de renting</FormLabel>
                    <FormControl>
                      <Input className="h-9" type="number" min={1} max={12} placeholder="Mes (1-12)" {...field} />
                    </FormControl>
                    <FormMessage className={fieldErrorClass} />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fechapago"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className={fieldLabelClass}>Fecha de pago</FormLabel>
                    <FormControl>
                      <Input className="h-9" type="date" {...field} />
                    </FormControl>
                    <FormMessage className={fieldErrorClass} />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="estadopago"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className={fieldLabelClass}>Estado del pago</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="h-9">
                          <SelectValue placeholder="Selecciona el estado" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ESTADOS_PAGO_GESTION.map((estado) => (
                          <SelectItem key={estado} value={estado}>{estado}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className={fieldErrorClass} />
                  </FormItem>
                )}
              />
            </div>
          </SectionCard>
        </form>
      </Form>
    </PageShell>
  );
};

export default RegistrarEdificio;
