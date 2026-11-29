

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ReactNode } from "react";
import { FileText, CheckCircle, Users, TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { format } from "date-fns";
import PageShell from "@/components/layout/PageShell";
import { StatGrid, StatGridItem } from "@/components/layout/StatGrid";

const SellerDashboardMain = () => {
  const { userProfile } = useAuth();

  // Fetch presupuestos enviados del vendedor (from presupuestos + prospectos join)
  const { data: presupuestosEnviados } = useQuery({
    queryKey: ['seller-quotes-sent', userProfile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('presupuestos')
        .select('*, prospectos!inner(communityname, adminname, vendedor_id, created_at)')
        .eq('estado', 'Enviado')
        .eq('prospectos.vendedor_id', userProfile?.id || '');
      if (error) throw error;
      return data || [];
    },
    enabled: !!userProfile?.id,
  });

  // Fetch presupuestos aceptados del vendedor
  const { data: presupuestosAceptados } = useQuery({
    queryKey: ['seller-quotes-accepted', userProfile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('presupuestos')
        .select('*, prospectos!inner(communityname, adminname, vendedor_id)')
        .eq('estado', 'Aceptado')
        .eq('prospectos.vendedor_id', userProfile?.id || '');
      if (error) throw error;
      return data || [];
    },
    enabled: !!userProfile?.id,
  });

  // Fetch clientes del vendedor
  const { data: clientes } = useQuery({
    queryKey: ['seller-clients', userProfile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('prospectos')
        .select('*')
        .in('estado_contacto', ['Primer Contacto', 'Segundo Contacto'])
        .eq('vendedor_id', userProfile?.id || '');
      if (error) throw error;
      return data || [];
    },
    enabled: !!userProfile?.id,
  });

  const totalPresupuestosEnviados = presupuestosEnviados?.length || 0;
  const totalPresupuestosAceptados = presupuestosAceptados?.length || 0;
  const totalClientes = clientes?.length || 0;
  const conversionRate = totalPresupuestosEnviados > 0 ? Math.round((totalPresupuestosAceptados / totalPresupuestosEnviados) * 100) : 0;

  const formatDate = (dateString: string) => format(new Date(dateString), "dd/MM/yyyy");

  return (
    <PageShell title="Dashboard" description="Resumen de tu actividad de ventas">
      <StatGrid className="lg:grid-cols-4">
        <StatGridItem title="Clientes" value={totalClientes.toString()} description="En seguimiento" icon={Users} />
        <StatGridItem title="Presupuestos enviados" value={totalPresupuestosEnviados.toString()} description="Total enviados" icon={FileText} />
        <StatGridItem title="Presupuestos aceptados" value={totalPresupuestosAceptados.toString()} description="Total aceptados" icon={CheckCircle} />
        <StatGridItem title="Tasa de conversión" value={`${conversionRate}%`} description="Aceptados sobre enviados" icon={TrendingUp} />
      </StatGrid>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RecentQuotesCard
          title="Presupuestos enviados recientes"
          emptyText="No hay presupuestos enviados"
          quotes={presupuestosEnviados}
          formatDate={formatDate}
          badge={<Badge variant="secondary" className="font-medium">Enviado</Badge>}
        />
        <RecentQuotesCard
          title="Presupuestos aceptados recientes"
          emptyText="No hay presupuestos aceptados"
          quotes={presupuestosAceptados}
          formatDate={formatDate}
          badge={<Badge className="border-success/20 bg-success/10 font-medium text-success hover:bg-success/10">Aceptado</Badge>}
        />
      </div>
    </PageShell>
  );
};

interface RecentQuotesCardProps {
  title: string;
  emptyText: string;
  quotes?: any[];
  formatDate: (date: string) => string;
  badge: ReactNode;
}

const RecentQuotesCard = ({ title, emptyText, quotes, formatDate, badge }: RecentQuotesCardProps) => (
  <Card className="rounded-xl">
    <CardHeader className="p-6 pb-4">
      <CardTitle className="text-base font-semibold tracking-normal">{title}</CardTitle>
    </CardHeader>
    <CardContent className="p-0">
      {quotes && quotes.length > 0 ? (
        <ul className="divide-y border-t">
          {quotes.slice(0, 5).map((q) => (
            <li key={q.id} className="flex items-center justify-between gap-4 px-6 py-3.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{q.prospectos?.communityname}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {q.prospectos?.adminname} · {formatDate(q.created_at)}
                </p>
              </div>
              {badge}
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-t px-6 py-10 text-center text-sm text-muted-foreground">{emptyText}</p>
      )}
    </CardContent>
  </Card>
);

export default SellerDashboardMain;
