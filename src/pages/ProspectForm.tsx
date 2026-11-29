
import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import PageShell from "@/components/layout/PageShell";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowRight, Plus } from "lucide-react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { supabase } from "@/integrations/supabase/client";
import BuildingTypeSelector, { type BuildingType } from "@/features/prospectos/components/BuildingTypeSelector";

const formSchema = z.object({
  adminName: z.string().min(1, { message: "El nombre del administrador es obligatorio" }),
  adminEmail: z.string().email({ message: "Correo electrónico inválido" }).min(1, { message: "El correo del administrador es obligatorio" }),
  managementCompany: z.string().optional(),
  additionalATs: z.array(
    z.object({
      name: z.string().min(1, { message: "El nombre es obligatorio" }),
      email: z.string().email({ message: "Correo electrónico inválido" }).min(1, { message: "El correo es obligatorio" }),
    })
  ).optional(),
  communityName: z.string().min(1, { message: "El nombre de la comunidad es obligatorio" }),
  buildingAddress: z.string().optional(),
  comuna: z.string().optional(),
  region: z.string().optional(),
  buildingType: z.string().default("Condominio"),
  units: z.number().optional(),
  nombrePortero: z.string().optional(),
  notas: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;
const ProspectForm = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedBuildingType, setSelectedBuildingType] = useState<BuildingType | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      adminName: "",
      adminEmail: "",
      managementCompany: "",
      additionalATs: [],
      communityName: "",
      buildingAddress: "",
      comuna: "",
      region: "",
      buildingType: "Condominio",
      units: undefined,
      nombrePortero: "",
      notas: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "additionalATs",
  });

  useEffect(() => {
    if (selectedBuildingType) {
      form.setValue("buildingType", selectedBuildingType);
      // Auto-set units to 1 for non-Condominio types
      if (selectedBuildingType !== "Condominio") {
        form.setValue("units", 1);
      }
    }
  }, [selectedBuildingType, form]);

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true);

    try {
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

      const { data: insertedData, error: supabaseError } = await supabase
        .from('prospectos')
        .insert([supabaseData])
        .select()
        .single();

      if (supabaseError) {
        console.error("Error saving to Supabase:", supabaseError);
        throw new Error("Error al guardar en la base de datos");
      }

      toast({
        title: "Cliente guardado",
        description: "Los datos del cliente han sido guardados correctamente.",
      });

      form.reset();
      setSelectedBuildingType(null);

      setTimeout(() => {
        navigate("/admin/clientes");
      }, 1500);

    } catch (error) {
      console.error("Error processing prospect:", error);
      toast({
        title: "Error",
        description: "Ocurrió un error al guardar los datos del cliente. Por favor, intente nuevamente.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBuildingTypeSelection = (type: BuildingType) => {
    setSelectedBuildingType(type);
    form.reset({
      adminName: "",
      adminEmail: "",
      managementCompany: "",
      additionalATs: [],
      communityName: "",
      buildingAddress: "",
      comuna: "",
      region: "",
      buildingType: type,
      units: type !== "Condominio" ? 1 : undefined,
      nombrePortero: "",
      notas: "",
    });
  };

  const getBuildingTypeLabel = (type: BuildingType) => {
    switch (type) { case "Condominio": return "Condominio"; case "Oficina": return "Oficina"; case "Hospitalario": return "Hospitalario"; case "Institucion": return "Institución"; case "Industria": return "Industria"; default: return "Condominio"; }
  };

  const showUnitsField = selectedBuildingType === "Condominio";

  return (
    <PageShell
      title="Captura cliente"
      description={
        <>
          Registra los datos del cliente para generar una cotización
          {userProfile?.nombre && <span className="text-foreground"> · Vendedor: {userProfile.nombre}</span>}
        </>
      }
      className={selectedBuildingType ? "max-w-5xl" : undefined}
    >
          {!selectedBuildingType ? (
            <BuildingTypeSelector onSelect={handleBuildingTypeSelection} />
          ) : (
            <Card className="rounded-xl">
              <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 border-b p-6">
                <div className="space-y-1">
                  <CardTitle className="text-base font-semibold tracking-normal">Datos del cliente</CardTitle>
                  <CardDescription>Tipo de edificio: {getBuildingTypeLabel(selectedBuildingType)}</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => setSelectedBuildingType(null)}>
                  Cambiar tipo
                </Button>
              </CardHeader>
              <CardContent className="p-6">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <div className="space-y-5">
                    <h3 className="text-sm font-semibold text-foreground">Administrador</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                      <FormField control={form.control} name="adminName" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre del administrador</FormLabel>
                          <FormControl><Input placeholder="Nombre completo" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="adminEmail" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Correo del administrador</FormLabel>
                          <FormControl><Input type="email" placeholder="correo@ejemplo.com" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="managementCompany" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Empresa administradora</FormLabel>
                          <FormControl><Input placeholder="Nombre de la empresa" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    {fields.length > 0 && (
                      <div className="space-y-5">
                        {fields.map((field, index) => (
                          <div key={field.id} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 pt-5 border-t">
                            <FormField control={form.control} name={`additionalATs.${index}.name`} render={({ field }) => (
                              <FormItem>
                                <FormLabel>Nombre del nuevo AT</FormLabel>
                                <FormControl><Input placeholder="Nombre completo" {...field} /></FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />
                            <FormField control={form.control} name={`additionalATs.${index}.email`} render={({ field }) => (
                              <FormItem>
                                <FormLabel>Correo nuevo AT</FormLabel>
                                <FormControl><Input type="email" placeholder="correo@ejemplo.com" {...field} /></FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />
                          </div>
                        ))}
                      </div>
                    )}

                    <div>
                      <Button type="button" variant="outline" size="sm" className="gap-2" onClick={() => append({ name: "", email: "" })}>
                        <Plus className="h-4 w-4" />
                        Agregar otro AT
                      </Button>
                    </div>
                    </div>

                    <div className="space-y-5 border-t pt-8">
                      <h3 className="text-sm font-semibold text-foreground">
                        Datos del {getBuildingTypeLabel(selectedBuildingType).toLowerCase()}
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                        <FormField control={form.control} name="communityName" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nombre de la comunidad o edificio</FormLabel>
                            <FormControl><Input placeholder={`Ej: ${getBuildingTypeLabel(selectedBuildingType)} Los Alpes`} {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="buildingAddress" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Dirección del {getBuildingTypeLabel(selectedBuildingType)}</FormLabel>
                            <FormControl><Input placeholder="Calle y número" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="comuna" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Comuna</FormLabel>
                            <FormControl><Input placeholder="Comuna" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="region" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Región</FormLabel>
                            <FormControl><Input placeholder="Región" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        {showUnitsField && (
                          <FormField control={form.control} name="units" render={({ field }) => (
                            <FormItem>
                              <FormLabel>Cantidad de unidades</FormLabel>
                              <FormControl><Input type="number" placeholder="0" {...field} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} value={field.value || ''} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                        )}
                        <FormField control={form.control} name="nombrePortero" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contacto</FormLabel>
                            <FormControl><Input placeholder="Nombre del contacto" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                      </div>

                      <FormField control={form.control} name="notas" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Notas adicionales</FormLabel>
                          <FormControl><Textarea placeholder="Observaciones o notas adicionales..." {...field} className="min-h-[100px] resize-none" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    <div className="flex justify-end gap-3 border-t pt-6">
                      <Button type="button" variant="outline" onClick={() => setSelectedBuildingType(null)}>
                        Cancelar
                      </Button>
                      <Button type="submit" disabled={isSubmitting} className="gap-2">
                        {isSubmitting ? "Guardando..." : "Guardar cliente"}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
        )}
    </PageShell>
  );
};

export default ProspectForm;
