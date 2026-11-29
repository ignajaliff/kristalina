import { Link, useLocation } from "react-router-dom";
import { LogOut, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SidebarNavGroup {
  group: string;
  items: { name: string; path: string; icon: LucideIcon; aliases?: string[]; matchPrefix?: boolean }[];
}

interface SidebarNavProps {
  groups: SidebarNavGroup[];
  onLogout: () => void;
  userName?: string;
  roleLabel?: string;
}

/** Menú lateral común de admin y vendedor. */
const SidebarNav = ({ groups, onLogout, userName, roleLabel }: SidebarNavProps) => {
  const location = useLocation();
  const isActive = (path: string, aliases: string[] = [], matchPrefix = false) =>
    [path, ...aliases].includes(location.pathname) || (matchPrefix && location.pathname.startsWith(`${path}/`));

  return (
    <aside className="flex h-full w-[240px] shrink-0 flex-col overflow-hidden border-r bg-card font-sans">
      <div className="flex h-[72px] shrink-0 items-center border-b px-6">
        <img src="/kristalina-logo.png" alt="Kristalina" className="h-auto max-h-10 w-auto max-w-full object-contain" />
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-6">
        {groups.map((group) => (
          <div key={group.group}>
            <h4 className="mb-2 px-3 text-xs font-medium text-muted-foreground">{group.group}</h4>
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(item.path, item.aliases, item.matchPrefix);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-accent font-medium text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-[18px] w-[18px] shrink-0 transition-colors",
                        active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                      )}
                      strokeWidth={1.75}
                    />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-1 border-t p-4">
        {userName && (
          <div className="px-3 pb-2">
            <p className="truncate text-sm font-medium text-foreground">{userName}</p>
            {roleLabel && <p className="text-xs text-muted-foreground">{roleLabel}</p>}
          </div>
        )}
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-destructive/5 hover:text-destructive"
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
};

export default SidebarNav;
