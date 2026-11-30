import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import AppSidebar from "@/components/layout/AppSidebar";

/** Menú en celular: botón hamburguesa que abre el mismo menú lateral en un panel. */
const MobileDrawer = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Cerrar el menú al navegar a otra página
  useEffect(() => setOpen(false), [pathname]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Abrir menú"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-input bg-card text-foreground"
        >
          <Menu className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[292px] max-w-[88vw] border-0 bg-transparent p-0 shadow-none sm:max-w-[292px] [&>button]:hidden">
        <SheetTitle className="sr-only">Menú</SheetTitle>
        <SheetDescription className="sr-only">Navegación principal del sistema</SheetDescription>
        <AppSidebar className="pr-3 [&>aside]:w-full" />
      </SheetContent>
    </Sheet>
  );
};

export default MobileDrawer;
