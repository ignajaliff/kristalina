import { Droplet } from "lucide-react";
import { useServicio } from "@/features/servicios/useServicio";

/** Píldora con el nombre del servicio activo, sobre el título de las páginas de lista. */
const ServiceChip = () => {
  const { servicio } = useServicio();
  if (!servicio) return null;
  return (
    <span className="inline-flex h-[30px] items-center gap-2 rounded-full bg-card pl-1 pr-3 text-[13px] font-medium text-primary shadow-card">
      <span className="bg-brand flex h-[22px] w-[22px] items-center justify-center rounded-full text-primary-foreground">
        <Droplet className="h-3 w-3" strokeWidth={2.25} />
      </span>
      {servicio.nombre}
    </span>
  );
};

export default ServiceChip;
