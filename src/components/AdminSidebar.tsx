import { BarChart3, FileText, Users, CheckSquare, CheckCircle, Building2, DollarSign } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import SidebarNav, { type SidebarNavGroup } from "@/components/layout/SidebarNav";

const menuGroups: SidebarNavGroup[] = [
  {
    group: "General",
    items: [{ name: "Dashboard", path: "/admin", icon: BarChart3 }],
  },
  {
    group: "Área de ventas",
    items: [
      { name: "Captura cliente", path: "/admin/prospects", icon: FileText },
      { name: "Prospectos", path: "/admin/clientes", icon: Users, matchPrefix: true },
      { name: "Presupuestos enviados", path: "/admin/quotes", icon: CheckSquare, matchPrefix: true },
      { name: "Presupuestos aceptados", path: "/admin/accepted-quotes", icon: CheckCircle, matchPrefix: true },
    ],
  },
  {
    group: "Área de gestión",
    items: [
      { name: "Gestión de pagos", path: "/admin/gestion", icon: DollarSign, matchPrefix: true },
      { name: "Gestión de edificios", path: "/admin/edificios", icon: Building2, matchPrefix: true },
    ],
  },
];

const AdminSidebar = () => {
  const { userProfile, logout } = useAuth();
  return <SidebarNav groups={menuGroups} onLogout={logout} userName={userProfile?.nombre} roleLabel="Administrador" />;
};

export default AdminSidebar;
