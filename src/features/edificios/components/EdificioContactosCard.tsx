import { useState, type ElementType } from "react";
import { ClipboardCheck, Eye, FileText, Mail, Plus, X } from "lucide-react";
import { toast } from "sonner";
import PreviewDialog from "@/components/layout/PreviewDialog";
import SectionCard from "@/components/layout/SectionCard";
import { cn } from "@/lib/utils";
import { previewEmail, type TipoEmail } from "../emailPreview";
import type { ColumnaContacto, EdificioInfoForm } from "../hooks/useEdificioInfoForm";

interface Grupo {
  columna: ColumnaContacto;
  tipo: TipoEmail;
  titulo: string;
  descripcion: string;
  icon: ElementType;
  iconClass: string;
}

// "Reportes" recibe el reporte trimestral (columna `contacto_automatizaciones`);
// "Administración" recibe las facturas emitidas (columna `contacto_administracion`).
const GRUPOS: Grupo[] = [
  { columna: "contacto_automatizaciones", tipo: "reportes", titulo: "Reportes", descripcion: "Reciben el reporte trimestral", icon: ClipboardCheck, iconClass: "bg-accent text-primary" },
  { columna: "contacto_administracion", tipo: "administracion", titulo: "Administración", descripcion: "Reciben las facturas emitidas", icon: FileText, iconClass: "bg-warning-soft text-warning" },
];

const miniInput = "h-[34px] w-full min-w-0 rounded-[10px] border border-border bg-card px-2.5 text-[13px] text-foreground outline-none transition-[border-color,box-shadow] duration-200 focus:border-subtle focus:shadow-focus";

const GrupoContactos = ({ grupo, form, onPreview }: { grupo: Grupo; form: EdificioInfoForm; onPreview: () => void }) => {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const contactos = form.contactos[grupo.columna];
  const listo = nombre.trim() !== "" && email.trim() !== "";

  const agregar = () => {
    const error = form.agregarContacto(grupo.columna, nombre, email);
    if (error) {
      toast.error(error);
      return;
    }
    setNombre("");
    setEmail("");
  };
  const alEnter = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      agregar();
    }
  };

  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-muted p-3">
      <div className="flex items-center gap-2.5 pb-0.5">
        <span className={cn("flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[11px]", grupo.iconClass)}>
          <grupo.icon className="h-4 w-4" strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[14.5px] font-medium text-foreground">{grupo.titulo}</h3>
          <p className="truncate text-[12.5px] text-muted-foreground">{grupo.descripcion}</p>
        </div>
        <button
          type="button"
          onClick={onPreview}
          className="flex h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[11px] bg-card px-3 text-[13px] font-medium text-foreground shadow-[inset_0_0_0_1px_hsl(var(--input))] transition-shadow duration-200 hover:shadow-[inset_0_0_0_1px_hsl(var(--foreground))]"
        >
          <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
          Ver email
        </button>
      </div>

      {contactos.length === 0 ? (
        <p className="text-[12.5px] text-faint">Sin contactos. Se usa el email del administrador.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {contactos.map((c, idx) => (
            <li key={`${c.email}-${idx}`} className="flex animate-fade-in items-center gap-2.5 rounded-[11px] bg-card py-[7px] pl-2.5 pr-2 shadow-[0_0_0_1px_hsl(var(--line))]">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-foreground">{c.nombre || "—"}</p>
                <p className="truncate text-xs text-muted-foreground">{c.email}</p>
              </div>
              <button
                type="button"
                onClick={() => form.quitarContacto(grupo.columna, idx)}
                disabled={form.saving}
                aria-label={`Quitar a ${c.nombre || c.email}`}
                className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full text-faint transition-colors duration-200 hover:bg-destructive-soft hover:text-destructive disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="grid grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)_auto] gap-1.5">
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} onKeyDown={alEnter} placeholder="Nombre" aria-label={`Nombre del contacto de ${grupo.titulo}`} className={miniInput} />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={alEnter} placeholder="correo@ejemplo.com" aria-label={`Email del contacto de ${grupo.titulo}`} className={miniInput} />
        <button
          type="button"
          onClick={agregar}
          disabled={!listo || form.saving}
          aria-label={`Agregar contacto de ${grupo.titulo}`}
          className={cn(
            "flex h-[34px] w-[34px] items-center justify-center rounded-[10px] text-primary-foreground transition-[background-color,filter] duration-200",
            listo ? "bg-primary hover:brightness-110" : "bg-[hsl(var(--chart-5))]"
          )}
        >
          <Plus className="h-[15px] w-[15px]" strokeWidth={2.25} />
        </button>
      </div>
    </div>
  );
};

interface EdificioContactosCardProps {
  form: EdificioInfoForm;
  edificioId: string;
}

/**
 * Contactos que reciben los emails automáticos, separados en Reportes y Administración.
 * Agregar o quitar un contacto queda como cambio sin guardar; "Ver email" abre la vista previa.
 */
const EdificioContactosCard = ({ form, edificioId }: EdificioContactosCardProps) => {
  const [preview, setPreview] = useState<Grupo | null>(null);
  const email = preview
    ? previewEmail(
        preview.tipo,
        { id: edificioId, communityname: form.cliente.communityname || null, adminname: form.cliente.adminname || null, adminemail: form.cliente.adminemail || null },
        form.contactos[preview.columna],
      )
    : null;

  return (
    <SectionCard icon={Mail} title="Contacto automatizaciones" description="Quién recibe cada email. El nombre se usa en el saludo.">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {GRUPOS.map((grupo) => (
          <GrupoContactos key={grupo.columna} grupo={grupo} form={form} onPreview={() => setPreview(grupo)} />
        ))}
      </div>

      <PreviewDialog
        open={!!email}
        onClose={() => setPreview(null)}
        title={email?.titulo}
        recipient={email ? `Para: ${email.para}` : undefined}
        subject={email?.asunto}
        html={email?.html ?? undefined}
        footnote={
          email?.html
            ? `Así se ve el mensaje que se envía, con ${preview?.tipo === "reportes" ? "el PDF del reporte" : "la factura"} adjunto.${form.dirty ? " Incluye los cambios que todavía no guardaste." : ""}`
            : undefined
        }
      >
        <p className="rounded-xl bg-warning-soft px-3.5 py-3 text-[13px] text-warning">
          Agrega un contacto o completa el email del administrador para que este mensaje se pueda enviar.
        </p>
      </PreviewDialog>
    </SectionCard>
  );
};

export default EdificioContactosCard;
