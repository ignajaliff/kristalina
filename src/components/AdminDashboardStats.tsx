
import { FileText, CheckCircle, Building2, Wallet, UserPlus } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { StatGrid, StatGridItem } from "@/components/layout/StatGrid";

const AdminDashboardStats = () => {
  // Fetch presupuestos stats
  const { data: presupuestosData } = useQuery({
    queryKey: ['presupuestos-stats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('presupuestos')
        .select('estado');
      if (error) throw error;
      return data;
    },
  });

  // Fetch nuevos clientes data for current month
  const { data: nuevosClientesData } = useQuery({
    queryKey: ['nuevos-clientes-stats'],
    queryFn: async () => {
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      const { data, error } = await supabase
        .from('prospectos')
        .select('estado_contacto, created_at')
        .in('estado_contacto', ['Primer Contacto', 'Segundo Contacto'])
        .gte('created_at', firstDayOfMonth.toISOString())
        .lte('created_at', lastDayOfMonth.toISOString());

      if (error) throw error;
      return data;
    },
  });

  // Fetch contratos stats
  const { data: contratosData } = useQuery({
    queryKey: ['contratos-stats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contratos')
        .select('estado_equipos');
      if (error) throw error;
      return data;
    },
  });

  // Fetch gestion data for monthly income
  const { data: gestionData } = useQuery({
    queryKey: ['gestion-stats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('gestion')
        .select('mesrenting, estadopago');
      if (error) throw error;
      return data;
    },
  });

  const presupuestosEnviados = presupuestosData?.filter(p => p.estado === 'Enviado').length || 0;
  const presupuestosAceptados = presupuestosData?.filter(p => p.estado === 'Aceptado').length || 0;
  const clientesGestionandose = contratosData?.filter(c => c.estado_equipos === 'Instalacion completada y verificada').length || 0;
  const nuevosClientesAgregados = nuevosClientesData?.length || 0;

  const ingresosMensuales = gestionData?.reduce((total, item) => {
    if (item.estadopago === 'Mes pagado') return total + (item.mesrenting || 0);
    return total;
  }, 0) || 0;

  const formatCurrency = (amount: number) => new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', minimumFractionDigits: 0 }).format(amount);

  return (
    <StatGrid className="lg:grid-cols-5">
      <StatGridItem title="Nuevos clientes" value={nuevosClientesAgregados.toString()} description="Ingresados este mes" icon={UserPlus} />
      <StatGridItem title="Presupuestos enviados" value={presupuestosEnviados.toString()} description="Pendientes de respuesta" icon={FileText} />
      <StatGridItem title="Presupuestos aceptados" value={presupuestosAceptados.toString()} description="Total histórico" icon={CheckCircle} />
      <StatGridItem title="Edificios en gestión" value={clientesGestionandose.toString()} description="Instalación verificada" icon={Building2} />
      <StatGridItem
        title="Ingresos mensuales"
        value={formatCurrency(ingresosMensuales)}
        description="Edificios con el mes pagado"
        icon={Wallet}
        className="sm:col-span-2 lg:col-span-1"
      />
    </StatGrid>
  );
};

export default AdminDashboardStats;
