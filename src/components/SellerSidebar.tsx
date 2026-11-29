import { BarChart3, PlusCircle, Users, CheckSquare, CheckCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import SidebarNav, { type SidebarNavGroup } from "@/components/layout/SidebarNav";

const menuGroups: SidebarNavGroup[] = [
  {
    group: "General",
    items: [{ name: "Dashboard", path: "/seller/dashboard", icon: BarChart3, aliases: ["/seller"] }],
  },
  {
    group: "Gestión de ventas",
    items: [
      { name: "Captura cliente", path: "/seller/prospects", icon: PlusCircle },
      { name: "Prospectos", path: "/seller/clientes", icon: Users, matchPrefix: true },
      { name: "Presupuestos enviados", path: "/seller/quotes", icon: CheckSquare, matchPrefix: true },
      { name: "Presupuestos aceptados", path: "/seller/accepted-quotes", icon: CheckCircle, matchPrefix: true },
    ],
  },
];

const SellerSidebar = () => {
  const { userProfile, logout } = useAuth();
  return <SidebarNav groups={menuGroups} onLogout={logout} userName={userProfile?.nombre} roleLabel="Vendedor" />;
};

export default SellerSidebar;
