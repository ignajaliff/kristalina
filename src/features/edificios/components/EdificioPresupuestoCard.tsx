import { Download, ExternalLink, FilePenLine, Pencil, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import SectionCard from "@/components/layout/SectionCard";
import { dataContratoDe, datosContratoDe, datosPresupuestoDe, descargarContrato, descargarPresupuesto } from "../descargas";
import { fechaCorta, formatMonto } from "../formato";
import type { Edificio } from "../hooks/useEdificio";
import type { EdificioInfoForm } from "../hooks/useEdificioInfoForm";
import EdificioKpi from "./EdificioKpi";
import EdificioPresupuestoForm from "./EdificioPresupuestoForm";

const texto = (v: unknown) => (v == null || v === "" ? "—" : String(v));

interface EdificioPresupuestoCardProps {
  item: Edificio;
  form: EdificioInfoForm;
}

/**
 * Condiciones aceptadas del presupuesto y del contrato en mini tarjetas, con sus descargas.
 * "Editar" las convierte en campos; los cambios se guardan con la barra "Cambios sin guardar".
 */
const EdificioPresupuestoCard = ({ item, form }: EdificioPresupuestoCardProps) => {
  const datos = datosPresupuestoDe(item);
  const dataContrato = dataContratoDe(item);
  const moneda = datos.moneda as string | undefined;
  const hasPresupuesto = Object.keys(datos).length > 0;
  const hasContrato = Object.keys(datosContratoDe(item)).length > 0;
  const docContrato = typeof dataContrato.doc_contrato === "string" ? dataContrato.doc_contrato : null;
  const totalPagos = Array.isArray(item.pagos) ? item.pagos.length : 0;
  const editando = form.editandoPresupuesto;

  const acciones = (
    <>
      {!editando && docContrato && (
        <Button asChild variant="outline" size="sm" className="h-[38px] gap-[7px]">
          <a href={docContrato} target="_blank" rel="noopener noreferrer">
            <ExternalLink strokeWidth={1.75} /> Ver contrato subido
          </a>
        </Button>
      )}
      {!editando && hasPresupuesto && (
        <Button type="button" variant="outline" size="sm" onClick={() => descargarPresupuesto(item)} className="h-[38px] gap-[7px]">
          <Download strokeWidth={1.75} /> Descargar presupuesto
        </Button>
      )}
      {!editando && hasContrato && (
        <Button type="button" variant="outline" size="sm" onClick={() => descargarContrato(item)} className="h-[38px] gap-[7px]">
          <Download strokeWidth={1.75} /> Descargar contrato
        </Button>
      )}
      {editando ? (
        <Button type="button" variant="ghost" size="sm" onClick={form.cancelarPresupuesto} disabled={form.saving} className="h-[38px] gap-[7px]">
          <Undo2 strokeWidth={1.75} /> Dejar de editar
        </Button>
      ) : (
        <Button type="button" variant="outline" size="sm" onClick={form.editarPresupuesto} className="h-[38px] gap-[7px]">
          <Pencil strokeWidth={1.75} /> Editar
        </Button>
      )}
    </>
  );

  return (
    <SectionCard
      icon={FilePenLine}
      title="Presupuesto y contrato"
      description={editando ? "Editando las condiciones" : "Condiciones aceptadas"}
      actions={<div className="hidden shrink-0 items-center gap-2 xl:flex">{acciones}</div>}
    >
      {editando ? (
        <EdificioPresupuestoForm form={form} />
      ) : (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
          {hasPresupuesto ? (
            <>
              <EdificioKpi label="Moneda" value={moneda === "UF" ? "UF" : "Pesos (CLP)"} />
              <EdificioKpi label="Presupuesto total" value={formatMonto(moneda, datos.presupuesto_total_deptos as number | null)} />
              <EdificioKpi label="Descuento" value={datos.descuento_porcentaje ? `${datos.descuento_porcentaje}%` : "—"} />
              <EdificioKpi label="Precio instalación" value={formatMonto(moneda, datos.precio_instalacion as number | null)} />
              <EdificioKpi label="Años de contrato" value={datos.anos_contrato ? `${datos.anos_contrato} años${totalPagos ? ` · ${totalPagos} pagos` : ""}` : "—"} />
              <EdificioKpi label="Renting mensual" value={formatMonto(moneda, item.monto_renting)} />
              <EdificioKpi label="Matriz principal" value={texto(datos.matriz_principal)} />
              <EdificioKpi label="Recirculación" value={texto(datos.recirculacion)} />
              <EdificioKpi label="Torre enfriamiento" value={datos.torre_enfriamiento ? "Sí" : "No"} />
            </>
          ) : (
            <p className="col-span-full rounded-[14px] bg-muted px-3 py-2.5 text-[13px] text-muted-foreground">Sin datos de presupuesto.</p>
          )}
          <EdificioKpi label="Método de cobro" value={item.metodo_cobro === "Inmediato" ? "Inmediato" : item.metodo_cobro === "Emisión de Factura" ? "Emisión de factura" : texto(item.metodo_cobro)} />
          <EdificioKpi label="Fecha firma" value={fechaCorta(dataContrato.fecha_contrato_firmado as string | null)} />
          <EdificioKpi label="Fecha instalación" value={fechaCorta(dataContrato.fecha_instalacion_equipos as string | null)} />
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2 xl:hidden">{acciones}</div>
    </SectionCard>
  );
};

export default EdificioPresupuestoCard;
