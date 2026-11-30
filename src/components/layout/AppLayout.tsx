import { Outlet } from "react-router-dom";
import { useServicio, useTemaServicio } from "@/features/servicios/useServicio";
import AppSidebar from "./AppSidebar";

/** Estructura persistente de la app: menú flotante a la izquierda y la página a la derecha. */
const AppLayout = () => {
  const { activo } = useServicio();
  useTemaServicio(activo);

  return (
    <div className="flex h-screen overflow-hidden bg-background font-sans text-foreground">
      <AppSidebar className="hidden lg:flex" />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
};

export default AppLayout;
