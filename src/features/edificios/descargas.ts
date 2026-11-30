import { generateContratoPDF } from "@/utils/contractPdfGenerator";
import { generatePresupuestoPDF } from "@/utils/pdfGenerator";
import type { Edificio } from "./hooks/useEdificio";

type Json = Record<string, unknown>;

/** `datos_presupuesto` dentro del JSON `data_presupuesto` del edificio. */
export const datosPresupuestoDe = (item: Pick<Edificio, "data_presupuesto">): Json =>
  ((item.data_presupuesto as { datos_presupuesto?: Json } | null)?.datos_presupuesto) || {};

/** JSON `data_contrato` del edificio (fechas, documento subido y `datos_contrato`). */
export const dataContratoDe = (item: Pick<Edificio, "data_contrato">): Json => (item.data_contrato as Json | null) || {};

export const datosContratoDe = (item: Pick<Edificio, "data_contrato">): Json =>
  (dataContratoDe(item).datos_contrato as Json | undefined) || {};

/** Cliente reconstruido desde las columnas del edificio, como lo esperan los generadores de PDF. */
const clienteDe = (item: Edificio) => ({
  communityname: item.communityname,
  adminname: item.adminname,
  adminemail: item.adminemail,
  managementcompany: item.managementcompany,
  buildingaddress: item.buildingaddress,
  comuna: item.comuna,
  region: item.region,
  buildingtype: item.buildingtype,
  units: item.units,
  nombre_portero: item.nombre_portero,
  notas: item.notas,
  additional_at: item.additional_at,
  vendedor: (item as { user_roles?: { nombre?: string } | null }).user_roles?.nombre ?? null,
});

const guardarBlob = (blob: Blob, nombre: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
};

/** Descarga el PDF del presupuesto generado con la plantilla. */
export const descargarPresupuesto = (item: Edificio) => {
  const cliente = clienteDe(item);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const blob = generatePresupuestoPDF(cliente as any, datosPresupuestoDe(item) as any);
  guardarBlob(blob, `presupuesto_${cliente.communityname || "edificio"}.pdf`);
};

/** Descarga el PDF del contrato generado con la plantilla. */
export const descargarContrato = (item: Edificio) => {
  const cliente = clienteDe(item);
  const blob = generateContratoPDF(
    {
      adminname: cliente.adminname || "",
      adminemail: cliente.adminemail || "",
      communityname: cliente.communityname || "",
      buildingaddress: cliente.buildingaddress || null,
      buildingtype: cliente.buildingtype || "",
      units: cliente.units || 0,
      vendedor: cliente.vendedor || null,
      monto: null,
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    datosContratoDe(item) as any,
  );
  guardarBlob(blob, `contrato_${cliente.communityname || "edificio"}.pdf`);
};
