import type { DatosContrato, PersonaAdicional } from "@/utils/contractPdfGenerator";

export type ModoContrato = "auto" | "manual";

export const DEVICE_INSTALLATION_OPTIONS = [
  "la sala de bombas y estanques de agua del edificio",
  "la sala de bombas, estanques de agua y torres de enfriamiento del edificio",
];

export const DEFAULT_CONTEXTO_EMPRESA = () =>
  `consta de Certificado de Estatuto Actualizado emitido por el Registro de Empresas y Sociedades del Ministerio de Economía, Fomento y Turismo de fecha 12 de enero de 2026, código de verificación: CRhHZW7rBhPL. Dichos instrumentos no se insertan por ser conocidos de las partes y del notario que autoriza`;

export const emptyPersona = (): PersonaAdicional => ({
  nombre: "",
  direccion: "",
  telefono: "",
  email: "",
});

export const emptyLegalData = (): DatosContrato => ({
  communityname: "",
  communityrut: "",
  communityemail: "",
  communityaddress: "",
  communityregion: "",
  communityformationdate: "",
  communitynotary: "",
  legalrepresentative: "",
  legalrepresentativerut: "",
  legalrepresentativesociety: "",
  societyrut: "",
  societyformationdate: "",
  societyaddress: "",
  contextoempresa: DEFAULT_CONTEXTO_EMPRESA(),
  legalrepresentativenationality: "",
  legalrepresentativemaritalstatus: "",
  legalrepresentativeprofession: "",
  societynotary: "",
  deviceinstallation: DEVICE_INSTALLATION_OPTIONS[0],
  legalrepresentativephone: "",
  contractTerm: "1",
  personasadicionales: [],
});

/** Campos de texto de `DatosContrato` (los que edita el formulario). */
export type CampoContrato = Exclude<keyof DatosContrato, "personasadicionales" | "datos_presupuesto">;

/**
 * Validación previa a aceptar. Devuelve el toast a mostrar, o null si está todo.
 * Manual: documento + datos de comunidad. Automático: representante legal.
 */
export const validarAceptacion = (modo: ModoContrato, legalData: DatosContrato, archivo: File | null) => {
  if (modo === "manual") {
    const missing: string[] = [];
    if (!archivo) missing.push("Documento del contrato");
    if (!legalData.communityname.trim()) missing.push("Nombre de la comunidad");
    if (!legalData.communityrut.trim()) missing.push("RUT Comunidad");
    if (!legalData.communityemail.trim()) missing.push("Email Comunidad");
    if (!legalData.communityaddress.trim()) missing.push("Dirección Comunidad");
    if (missing.length > 0) {
      return { title: "Información incompleta", description: `Completa los campos obligatorios: ${missing.join(", ")}.` };
    }
    return null;
  }
  if (!legalData.legalrepresentative.trim()) {
    return { title: "Campo requerido", description: "Ingresa el nombre del representante legal." };
  }
  return null;
};
