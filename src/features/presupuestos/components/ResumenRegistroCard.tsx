import { Building2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import SectionCard from "@/components/layout/SectionCard";
import { descargarContrato, tieneContratoDescargable } from "@/features/contratos/descargarContrato";
import { TIPO_EDIFICIO_LABEL } from "@/features/contratos/schema";
import { descargarPresupuesto, tieneDocumento } from "../quote";
import { datosPresupuesto, formatMonto, tipoYUnidades, type Registro } from "../registro";

interface Fila {
  k: string;
  v: string;
  /** Segunda línea, en gris. */
  h?: string;
}

/** Tarjeta Resumen del detalle: cliente, presupuesto aceptado y descargas. */
const ResumenRegistroCard = ({ registro, conContrato, className }: { registro: Registro; conContrato: boolean; className?: string }) => {
  const { quote, contrato } = registro;
  const d = datosPresupuesto(quote);
  const pagos = d.anos ? `${d.anos * 12} pagos` : undefined;

  const filas: Fila[] = [
    { k: "Comunidad", v: tipoYUnidades(quote, TIPO_EDIFICIO_LABEL), h: [quote.buildingaddress, quote.comuna, quote.region].filter(Boolean).join(", ") },
    { k: "Administrador", v: quote.adminname || "—", h: [quote.adminemail, quote.managementcompany].filter(Boolean).join(" · ") },
    { k: "Vendedor", v: quote.vendedor || "Sin asignar" },
    { k: "Presupuesto total", v: formatMonto(d.total, d.moneda), h: d.descuento ? `${d.descuento}% de descuento` : undefined },
    { k: "Precio instalación", v: formatMonto(d.instalacion, d.moneda) },
    { k: "Años de contrato", v: d.anos ? String(d.anos) : "—", h: pagos },
    { k: "Equipos", v: `Matriz ${d.matriz ?? "—"} · Recirculación ${d.recirculacion ?? "—"}`, h: d.torre ? "Con torre de enfriamiento" : "Sin torre de enfriamiento" },
    { k: "Documento", v: !registro.tienePresupuesto ? "Sin presupuesto" : quote.doc_presupuesto ? "Cargado manualmente" : "Plantilla del sistema" },
  ];

  return (
    <SectionCard
      icon={Building2}
      title="Resumen"
      description={quote.status === "Aceptado" ? "Cliente y presupuesto aceptado" : "Cliente y presupuesto enviado"}
      scroll
      cardClassName={className}
      contentClassName="flex flex-col gap-3"
    >
      <dl className="flex flex-col">
        {filas.map((fila) => (
          <div key={fila.k} className="flex justify-between gap-3.5 border-t border-line py-2 text-[13.5px] leading-[19px]">
            <dt className="shrink-0 text-muted-foreground">{fila.k}</dt>
            <dd className="min-w-0 break-words text-right font-medium text-foreground">
              {fila.v}
              {fila.h && <span className="block text-[12.5px] font-normal text-muted-foreground">{fila.h}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto flex flex-col gap-2">
        {registro.tienePresupuesto && (
          <Button type="button" variant="outline" disabled={!tieneDocumento(quote)} onClick={() => descargarPresupuesto(quote)} className="text-[13.5px]">
            <Download strokeWidth={1.75} />
            Descargar presupuesto
          </Button>
        )}
        {conContrato && contrato && tieneContratoDescargable(contrato) && (
          <Button type="button" variant="outline" onClick={() => descargarContrato(contrato, quote)} className="text-[13.5px]">
            <Download strokeWidth={1.75} />
            Descargar contrato
          </Button>
        )}
      </div>
    </SectionCard>
  );
};

export default ResumenRegistroCard;
