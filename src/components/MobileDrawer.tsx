import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import AdminSidebar from "./AdminSidebar";
import SellerSidebar from "./SellerSidebar";

const MobileDrawer = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const Sidebar = pathname.startsWith("/seller") ? SellerSidebar : AdminSidebar;

  // Cerrar el menú al navegar a otra página
  useEffect(() => setOpen(false), [pathname]);

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button size="icon" variant="ghost" className="h-9 w-9 text-muted-foreground md:hidden" aria-label="Abrir menú">
          <Menu className="h-5 w-5" />
        </Button>
      </DrawerTrigger>
      <DrawerContent className="h-[80vh]">
        <div className="h-full overflow-hidden [&>aside]:w-full [&>aside]:border-r-0">
          <Sidebar />
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default MobileDrawer;
