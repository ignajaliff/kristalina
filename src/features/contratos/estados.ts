import type { Tables } from "@/integrations/supabase/types";
import { INSTALACION_COMPLETADA, type EstadosContratoForm } from "./hooks/useModificarContrato";

export const CONTRATO_FIRMADO = "Contrato firmado";
export const CONTRATO_NO_FIRMADO = "Contrato no firmado";
export const EQUIPOS_SIN_INSTALAR = "Equipos sin instalar";
export const EQUIPOS_EN_ESPERA = "En espera de instalacion";

export const OPCIONES_ESTADO_CONTRATO = [
  { value: CONTRATO_NO_FIRMADO, label: "Contrato no firmado" },
  { value: CONTRATO_FIRMADO, label: "Contrato firmado" },
];

export const OPCIONES_ESTADO_EQUIPOS = [
  { value: EQUIPOS_SIN_INSTALAR, label: "Equipos sin instalar" },
  { value: EQUIPOS_EN_ESPERA, label: "En espera de instalación" },
  { value: INSTALACION_COMPLETADA, label: "Instalación completada" },
];

export const estadoEquiposLabel = (estado: string) => OPCIONES_ESTADO_EQUIPOS.find((o) => o.value === estado)?.label ?? estado;

/** Estados guardados del contrato, en la forma que edita el detalle. */
export const formDeContrato = (contrato: Tables<"contratos">): EstadosContratoForm => ({
  estado_contrato: contrato.estado_contrato,
  estado_equipos: contrato.estado_equipos,
  fecha_contrato_firmado: contrato.fecha_contrato_firmado || "",
  fecha_instalacion_equipos: contrato.fecha_instalacion_equipos || "",
});

export const mismoForm = (a: EstadosContratoForm, b: EstadosContratoForm) =>
  a.estado_contrato === b.estado_contrato &&
  a.estado_equipos === b.estado_equipos &&
  a.fecha_contrato_firmado === b.fecha_contrato_firmado &&
  a.fecha_instalacion_equipos === b.fecha_instalacion_equipos;

export interface FlagsContrato {
  /** Contrato firmado y con fecha. */
  firmaOk: boolean;
  /** Además, instalación completada y con fecha: ya se pueden configurar los pagos. */
  instOk: boolean;
  /** Por qué no se puede guardar todavía ("" si se puede). */
  bloqueo: string;
}

/**
 * Orden del contrato: firma → instalación → pagos. La instalación completada no se guarda
 * sola: se confirma junto con la configuración de pagos, que pasa el cliente a Gestión.
 */
export const flagsContrato = (form: EstadosContratoForm): FlagsContrato => {
  const firmado = form.estado_contrato === CONTRATO_FIRMADO;
  const firmaOk = firmado && !!form.fecha_contrato_firmado;
  const instalado = form.estado_equipos === INSTALACION_COMPLETADA;
  const instOk = firmaOk && instalado && !!form.fecha_instalacion_equipos;
  const bloqueo =
    firmado && !form.fecha_contrato_firmado
      ? "Falta la fecha de firma"
      : instalado && !instOk
        ? firmaOk
          ? "Falta la fecha de instalación"
          : "Primero firma el contrato"
        : "";
  return { firmaOk, instOk, bloqueo };
};
