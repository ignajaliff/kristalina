import { useLayoutEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Building2, ChartColumn, ChevronRight, DollarSign, FileText, LogOut, SquareCheckBig, Users, type LucideIcon } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { RUTA_PANEL_GLOBAL, SERVICIO_COLOR, SERVICIOS, type Servicio } from "@/features/servicios/servicios";
import { useServicio } from "@/features/servicios/useServicio";
import { cn } from "@/lib/utils";

interface NavItem {
  name: string;
  path: string;
  icon: LucideIcon;
  /** Activo también en las subrutas (`path/...`). */
  matchPrefix?: boolean;
  /** Otras rutas que marcan este ítem como activo. */
  aliases?: string[];
}
interface NavGroup {
  group: string;
  items: NavItem[];
}

const ADMIN_K1: NavGroup[] = [
  { group: "", items: [{ name: "Dashboard", path: "/admin", icon: ChartColumn }] },
  {
    group: "Ventas",
    items: [
      { name: "Captura cliente", path: "/admin/prospects", icon: FileText },
      { name: "Prospectos", path: "/admin/clientes", icon: Users, matchPrefix: true },
      { name: "Presupuestos y contratos", path: "/admin/presupuestos", icon: SquareCheckBig, matchPrefix: true },
    ],
  },
  {
    group: "Gestión",
    items: [
      { name: "Gestión de pagos", path: "/admin/gestion", icon: DollarSign, matchPrefix: true },
      { name: "Gestión de edificios", path: "/admin/edificios", icon: Building2, matchPrefix: true },
    ],
  },
];

const SELLER: NavGroup[] = [
  { group: "", items: [{ name: "Dashboard", path: "/seller/dashboard", icon: ChartColumn, aliases: ["/seller"] }] },
  {
    group: "Ventas",
    items: [
      { name: "Captura cliente", path: "/seller/prospects", icon: FileText },
      { name: "Prospectos", path: "/seller/clientes", icon: Users, matchPrefix: true },
      { name: "Presupuestos y contratos", path: "/seller/presupuestos", icon: SquareCheckBig, matchPrefix: true },
    ],
  },
];

const iniciales = (nombre?: string) =>
  (nombre ?? "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "·";

const Logo = ({ servicio, alto, className }: { servicio: Servicio; alto: number; className?: string }) => (
  <img src={servicio.logo} alt={servicio.nombre} style={{ height: alto }} className={cn("block w-auto max-w-full", className)} />
);

/**
 * Menú lateral. En el panel global es compacto y centrado (botón "Dashboard global" + los 3 servicios);
 * dentro de un servicio ocupa todo el alto, con el logo arriba, sus ítems y "Otros servicios".
 * El vendedor solo ve Kristalina K-1 y no tiene panel global.
 */
const AppSidebar = ({ className }: { className?: string }) => {
  const { pathname } = useLocation();
  const { userProfile, logout } = useAuth();
  const { activo, esGlobal, servicio } = useServicio();
  const isSeller = pathname.startsWith("/seller");

  const asideRef = useRef<HTMLElement>(null);
  const altoPrevio = useRef<number | null>(null);

  // Al pasar del panel global a un servicio (o al revés) el menú crece o se encoge.
  useLayoutEffect(() => {
    const el = asideRef.current;
    if (!el) return;
    const alto = el.offsetHeight;
    const previo = altoPrevio.current;
    altoPrevio.current = alto;
    if (previo !== null && Math.abs(previo - alto) > 4 && typeof el.animate === "function") {
      el.animate([{ height: `${previo}px` }, { height: `${alto}px` }], { duration: 620, easing: "cubic-bezier(.65,0,.35,1)" });
    }
  }, [esGlobal]);

  const isActive = (item: NavItem) =>
    [item.path, ...(item.aliases ?? [])].includes(pathname) || (!!item.matchPrefix && pathname.startsWith(`${item.path}/`));

  const groups: NavGroup[] = isSeller
    ? SELLER
    : servicio?.tieneModulos
      ? ADMIN_K1
      : servicio
        ? [{ group: "", items: [{ name: "Dashboard", path: servicio.ruta, icon: ChartColumn }] }]
        : [];
  const otros = SERVICIOS.filter((s) => s.id !== activo);

  let orden = 0;

  return (
    <div className={cn("flex h-full shrink-0 py-3 pl-3", esGlobal ? "items-center" : "items-stretch", className)}>
      <aside
        ref={asideRef}
        className={cn("flex max-h-full w-64 flex-col overflow-hidden rounded-panel bg-card shadow-card", esGlobal ? "h-auto" : "h-full")}
      >
        {servicio && (
          <div key={`logo-${servicio.id}`} className="flex h-[62px] shrink-0 animate-slide-in items-center px-[22px] pt-5">
            <Logo servicio={servicio} alto={servicio.logoAlto.cabecera} />
          </div>
        )}

        {esGlobal ? (
          <nav key="global" className="flex min-h-0 flex-col gap-2 overflow-y-auto overflow-x-hidden p-3 pt-3.5" aria-label="Servicios">
            <Link
              to={RUTA_PANEL_GLOBAL}
              aria-current="page"
              className="bg-graphite-lights mb-2.5 flex h-12 shrink-0 items-center justify-center rounded-[14px] text-[13px] font-semibold uppercase tracking-[0.14em] text-primary-foreground shadow-float"
            >
              Dashboard global
            </Link>
            <p className="mb-0.5 px-2.5 text-xs font-medium text-muted-foreground">Servicios</p>
            {SERVICIOS.map((s, i) => (
              <Link
                key={s.id}
                to={s.ruta}
                title={`Abrir ${s.nombre}`}
                style={{ animationDelay: `${80 + i * 70}ms` }}
                className={cn(
                  "flex h-[62px] shrink-0 animate-enter items-center justify-between gap-2.5 rounded-2xl bg-card pl-4 pr-3.5 text-faint shadow-[0_0_0_1px_hsl(var(--border))] transition-colors duration-200",
                  SERVICIO_COLOR[s.id].hoverSoft,
                  SERVICIO_COLOR[s.id].hoverText
                )}
              >
                <Logo servicio={s} alto={s.logoAlto.tarjeta} className="pointer-events-none" />
                <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={2} />
              </Link>
            ))}
            <p className="mt-1.5 px-2.5 text-[12.5px] leading-[18px] text-muted-foreground">Toca un servicio para abrir su panel.</p>
          </nav>
        ) : (
          <>
            {!isSeller && (
              <div className="px-3 pt-2.5">
                <Link
                  to={RUTA_PANEL_GLOBAL}
                  className="inline-flex h-[30px] items-center gap-1.5 rounded-full bg-secondary pl-2 pr-3 text-[12.5px] font-medium text-subtle transition-colors duration-200 hover:bg-graphite hover:text-primary-foreground"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
                  Panel global
                </Link>
              </div>
            )}
            <nav key={activo} className="flex min-h-0 flex-col gap-px overflow-y-auto overflow-x-hidden px-3 pb-3 pt-2.5" aria-label="Menú principal">
              {groups.map((group) => (
                <div key={group.group || "general"} className="flex flex-col gap-px">
                  {group.group && <p className="px-2.5 pb-1.5 pt-3 text-xs font-medium text-muted-foreground">{group.group}</p>}
                  {group.items.map((item) => {
                    const active = isActive(item);
                    const delay = 60 + orden++ * 40;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        aria-current={active ? "page" : undefined}
                        style={{ animationDelay: `${delay}ms` }}
                        className={cn(
                          "flex animate-slide-in items-center gap-[11px] rounded-xl p-2.5 text-sm leading-5 transition-colors duration-200",
                          active ? "bg-primary font-medium text-primary-foreground shadow-glow-sm" : "text-subtle hover:bg-secondary hover:text-foreground"
                        )}
                      >
                        <item.icon className={cn("h-[18px] w-[18px] shrink-0", active ? "text-brand-icon" : "text-muted-foreground")} strokeWidth={1.75} />
                        <span className="truncate">{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              ))}

              {!isSeller && (
                <>
                  <p className="mb-2 mt-[18px] px-2.5 text-xs font-medium text-muted-foreground">Otros servicios</p>
                  <div className="grid grid-cols-2 gap-2">
                    {otros.map((s) => (
                      <Link
                        key={s.id}
                        to={s.ruta}
                        title={`Cambiar a ${s.nombre}`}
                        className={cn(
                          "flex h-12 items-center justify-center rounded-[14px] bg-card px-2 shadow-[0_0_0_1px_hsl(var(--border))] transition-colors duration-200",
                          SERVICIO_COLOR[s.id].hoverSoft
                        )}
                      >
                        <Logo servicio={s} alto={s.logoAlto.chico} className="pointer-events-none" />
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </nav>
          </>
        )}

        <div className="mt-auto flex shrink-0 items-center gap-2.5 border-t border-line p-3">
          <div className={cn("h-[38px] w-[38px] shrink-0 rounded-full p-0.5", esGlobal ? "bg-tri-ring" : "bg-brand")}>
            <div className="flex h-full w-full items-center justify-center rounded-full bg-card text-[13px] font-semibold text-foreground">
              {iniciales(userProfile?.nombre)}
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium leading-[18px] text-foreground">{userProfile?.nombre ?? "Usuario"}</p>
            <p className="text-xs leading-4 text-muted-foreground">{isSeller ? "Vendedor" : "Administrador"}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-subtle transition-colors duration-200 hover:border-destructive-border hover:bg-destructive-soft hover:text-destructive"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </aside>
    </div>
  );
};

export default AppSidebar;
