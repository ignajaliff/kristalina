import { useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import AdminDashboardStats from "@/components/AdminDashboardStats";
import { MonthlyPerformanceChart, SectorDistributionChart } from "@/components/AdminDashboardCharts";
import PageShell from "@/components/layout/PageShell";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

type ActivityTone = "primary" | "success" | "muted";

interface Activity {
  id: string;
  type: "prospecto" | "presupuesto" | "gestion";
  title: string;
  detail: string;
  timestamp: string;
  tone: ActivityTone;
}

const AdminDashboard = () => {
  const { data: recentActivity } = useQuery({
    queryKey: ['recent-activity'],
    queryFn: async (): Promise<Activity[]> => {
      const { data: prospectos, error: prospectosError } = await supabase
        .from('prospectos')
        .select('id, communityname, estado_contacto, created_at')
        .order('created_at', { ascending: false })
        .limit(5);

      if (prospectosError) console.error('Error fetching prospectos activity:', prospectosError);

      const { data: presupuestos, error: presupuestosError } = await supabase
        .from('presupuestos')
        .select('id, estado, created_at, prospectos(communityname)')
        .order('created_at', { ascending: false })
        .limit(5);

      if (presupuestosError) console.error('Error fetching presupuestos activity:', presupuestosError);

      const { data: gestion, error: gestionError } = await supabase
        .from('gestion')
        .select('id, communityname, estadopago, created_at, updated_at')
        .order('updated_at', { ascending: false })
        .limit(5);

      if (gestionError) console.error('Error fetching gestion activity:', gestionError);

      const allActivities: Activity[] = [
        ...(prospectos || []).map((p) => ({
          id: p.id,
          type: 'prospecto' as const,
          title: 'Nuevo prospecto',
          detail: p.communityname,
          timestamp: p.created_at,
          tone: 'primary' as const,
        })),
        ...(presupuestos || []).map((p: any) => ({
          id: p.id,
          type: 'presupuesto' as const,
          title: p.estado === 'Aceptado' ? 'Presupuesto aceptado' : 'Presupuesto enviado',
          detail: p.prospectos?.communityname || 'Sin nombre',
          timestamp: p.created_at,
          tone: (p.estado === 'Aceptado' ? 'success' : 'primary') as ActivityTone,
        })),
        ...(gestion || []).map((g: any) => ({
          id: g.id,
          type: 'gestion' as const,
          title: g.estadopago === 'Mes pagado' ? 'Pago confirmado' : 'Registro actualizado',
          detail: g.communityname || 'Sin nombre',
          timestamp: g.updated_at || g.created_at,
          tone: (g.estadopago === 'Mes pagado' ? 'success' : 'muted') as ActivityTone,
        })),
      ]
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 6);

      return allActivities;
    },
  });

  const today = format(new Date(), "EEEE d 'de' MMMM, yyyy", { locale: es });

  return (
    <PageShell
      title="Panel de control"
      actions={<p className="hidden text-sm text-muted-foreground first-letter:uppercase sm:block">{today}</p>}
    >
      <AdminDashboardStats />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MonthlyPerformanceChart />
        </div>
        <SectorDistributionChart />
      </div>

      <RecentActivityCard activities={recentActivity} />
    </PageShell>
  );
};

const formatTimeAgo = (timestamp: string) => {
  const diffInMinutes = Math.floor((Date.now() - parseISO(timestamp).getTime()) / (1000 * 60));
  if (diffInMinutes < 60) return `Hace ${Math.max(diffInMinutes, 0)} min`;
  if (diffInMinutes < 1440) return `Hace ${Math.floor(diffInMinutes / 60)} h`;
  return `Hace ${Math.floor(diffInMinutes / 1440)} d`;
};

const toneStyles: Record<ActivityTone, { dot: string; text: string }> = {
  primary: { dot: "bg-primary", text: "text-primary" },
  success: { dot: "bg-success", text: "text-success" },
  muted: { dot: "bg-muted-foreground/50", text: "text-muted-foreground" },
};

const RecentActivityCard = ({ activities }: { activities?: Activity[] }) => (
  <Card className="rounded-xl">
    <CardHeader className="space-y-1 p-6 pb-4">
      <CardTitle className="text-base font-semibold tracking-normal">Actividad reciente</CardTitle>
      <CardDescription>Últimos movimientos de prospectos, presupuestos y pagos</CardDescription>
    </CardHeader>
    <CardContent className="p-0">
      {activities?.length ? (
        <ul className="divide-y border-t">
          {activities.map((activity) => (
            <ActivityItem key={`${activity.type}-${activity.id}`} activity={activity} />
          ))}
        </ul>
      ) : (
        <p className="border-t px-6 py-12 text-center text-sm text-muted-foreground">
          Sin actividad registrada
        </p>
      )}
    </CardContent>
  </Card>
);

const ActivityItem = ({ activity }: { activity: Activity }) => {
  const styles = toneStyles[activity.tone];

  return (
    <li className="flex items-center gap-4 px-6 py-3.5 transition-colors hover:bg-muted/50">
      <span className={cn("h-2 w-2 shrink-0 rounded-full", styles.dot)} />
      <p className="min-w-0 flex-1 truncate text-sm font-medium">{activity.detail}</p>
      <span className={cn("hidden sm:inline shrink-0 text-sm", styles.text)}>{activity.title}</span>
      <span className="w-20 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
        {formatTimeAgo(activity.timestamp)}
      </span>
    </li>
  );
};

export default AdminDashboard;
