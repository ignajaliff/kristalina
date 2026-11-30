import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    if (import.meta.env.DEV) console.error("404: ruta inexistente", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md animate-enter rounded-panel bg-card px-8 py-10 text-center shadow-card">
        <p className="text-[13px] font-medium text-primary">Error 404</p>
        <h1 className="kr-title mt-2">Página no encontrada</h1>
        <p className="mt-3 text-sm text-muted-foreground">La dirección que buscas no existe o fue movida.</p>
        <Button asChild size="lg" className="mt-7">
          <Link to="/">Volver al inicio</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
