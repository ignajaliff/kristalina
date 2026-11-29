import { ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

// TODO: datos de ejemplo heredados. Conectar a `presupuestos` (por mes) y al sector de cada cliente.
const barData = [
  { name: "Ene", presupuestos: 65, aceptados: 28 },
  { name: "Feb", presupuestos: 59, aceptados: 32 },
  { name: "Mar", presupuestos: 80, aceptados: 41 },
  { name: "Abr", presupuestos: 81, aceptados: 37 },
  { name: "May", presupuestos: 56, aceptados: 24 },
  { name: "Jun", presupuestos: 55, aceptados: 29 },
];

const pieData = [
  { name: "Edificio", value: 56, color: "hsl(var(--chart-1))" },
  { name: "Escolar", value: 24, color: "hsl(var(--chart-2))" },
  { name: "Industrial", value: 20, color: "hsl(var(--chart-3))" },
];

const axisTick = { fill: "hsl(var(--muted-foreground))", fontSize: 12 };

const tooltipStyle = {
  backgroundColor: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 8,
  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
  fontSize: 12,
  color: "hsl(var(--foreground))",
  padding: "8px 12px",
};

const LegendDot = ({ color, label }: { color: string; label: string }) => (
  <span className="flex items-center gap-2 text-xs text-muted-foreground">
    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
    {label}
  </span>
);

export const MonthlyPerformanceChart = () => (
  <Card className="rounded-xl">
    <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 p-6 pb-2">
      <div className="space-y-1">
        <CardTitle className="text-base font-semibold tracking-normal">Rendimiento mensual</CardTitle>
        <CardDescription>Presupuestos enviados y aceptados</CardDescription>
      </div>
      <div className="flex shrink-0 items-center gap-4 pt-1">
        <LegendDot color="hsl(var(--chart-4))" label="Enviados" />
        <LegendDot color="hsl(var(--chart-1))" label="Aceptados" />
      </div>
    </CardHeader>
    <CardContent className="h-[300px] p-6 pt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={barData} margin={{ top: 8, right: 0, left: -24, bottom: 0 }} barGap={4}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="hsl(var(--border))" />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={axisTick} dy={8} />
          <YAxis axisLine={false} tickLine={false} tick={axisTick} />
          <Tooltip cursor={{ fill: "hsl(var(--muted))" }} contentStyle={tooltipStyle} />
          <Bar dataKey="presupuestos" name="Enviados" fill="hsl(var(--chart-4))" radius={[6, 6, 0, 0]} maxBarSize={28} />
          <Bar dataKey="aceptados" name="Aceptados" fill="hsl(var(--chart-1))" radius={[6, 6, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </CardContent>
  </Card>
);

export const SectorDistributionChart = () => {
  const total = pieData.reduce((sum, item) => sum + item.value, 0);
  const percent = (value: number) => Math.round((value / total) * 100);
  const main = pieData.reduce((max, item) => (item.value > max.value ? item : max), pieData[0]);

  return (
    <Card className="flex h-full flex-col rounded-xl">
      <CardHeader className="space-y-1 p-6 pb-2">
        <CardTitle className="text-base font-semibold tracking-normal">Distribución por sector</CardTitle>
        <CardDescription>Clientes según tipo de edificio</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col p-6 pt-2">
        <div className="relative h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                innerRadius="72%"
                outerRadius="100%"
                paddingAngle={3}
                cornerRadius={6}
                stroke="none"
                startAngle={90}
                endAngle={-270}
              >
                {pieData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-semibold tracking-tight tabular-nums">{percent(main.value)}%</span>
            <span className="text-xs text-muted-foreground">{main.name}</span>
          </div>
        </div>
        <ul className="mt-6 space-y-3">
          {pieData.map((item) => (
            <li key={item.name} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2.5 text-muted-foreground">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                {item.name}
              </span>
              <span className="font-medium tabular-nums">{percent(item.value)}%</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};
