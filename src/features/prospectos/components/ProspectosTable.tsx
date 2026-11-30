import { ArrowRight, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusPill from "@/components/layout/StatusPill";
import { cn } from "@/lib/utils";
import { ESTADO_LABEL, estadoTone, haceTexto, siguientePaso, tipoEdificioLabel, type Prospecto } from "../types";

interface ProspectosTableProps {
  prospectos: Prospecto[];
  onOpen: (prospecto: Prospecto) => void;
  onAdvance: (prospecto: Prospecto) => void;
  advancingId?: string;
}

const tipoTexto = (p: Prospecto) =>
  `${tipoEdificioLabel(p.buildingtype)}${p.units > 0 && p.buildingtype === "Condominio" ? ` · ${p.units} unidades` : ""}`;

const fechaIngreso = (fecha: string) =>
  new Date(fecha).toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" });

const Estado = ({ prospecto }: { prospecto: Prospecto }) => (
  <StatusPill tone={estadoTone(prospecto.estado_contacto)}>{ESTADO_LABEL[prospecto.estado_contacto ?? ""] ?? prospecto.estado_contacto}</StatusPill>
);

interface PasoButtonProps {
  prospecto: Prospecto;
  advancing: boolean;
  onAdvance: (prospecto: Prospecto) => void;
  className?: string;
}

/** Botón del próximo paso: confirmar el primer contacto o enviar el presupuesto. */
const PasoButton = ({ prospecto, advancing, onAdvance, className }: PasoButtonProps) => {
  const paso = siguientePaso(prospecto.estado_contacto);
  if (!paso) return null;
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={advancing}
      className={cn("h-[34px] gap-1.5 rounded-[11px] px-3 text-[13px] [&_svg]:size-3.5", className)}
      onClick={(e) => {
        e.stopPropagation();
        onAdvance(prospecto);
      }}
    >
      {advancing && <Loader2 className="animate-spin" />}
      {paso.label}
      {!advancing && <ArrowRight strokeWidth={2} />}
    </Button>
  );
};

/**
 * Lista de prospectos: tabla en escritorio y tarjetas en celular.
 * Toda la fila abre el detalle; el botón ejecuta el próximo paso.
 */
const ProspectosTable = ({ prospectos, onOpen, onAdvance, advancingId }: ProspectosTableProps) => (
  <>
    <div className="hidden overflow-hidden rounded-card bg-card shadow-card lg:block">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="pl-[22px] text-[12.5px] font-medium">Comunidad</TableHead>
            <TableHead className="hidden text-[12.5px] font-medium 2xl:table-cell">Ubicación</TableHead>
            <TableHead className="text-[12.5px] font-medium">Administrador</TableHead>
            <TableHead className="hidden w-[13%] text-[12.5px] font-medium xl:table-cell">Vendedor</TableHead>
            <TableHead className="w-[158px] text-[12.5px] font-medium">Estado</TableHead>
            <TableHead className="w-[124px] text-[12.5px] font-medium">Ingreso</TableHead>
            <TableHead className="w-[276px] pr-[22px] text-right text-[12.5px] font-medium">Próximo paso</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {prospectos.map((p) => (
            <TableRow
              key={p.id}
              tabIndex={0}
              onClick={() => onOpen(p)}
              onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && onOpen(p)}
              className="group cursor-pointer focus-visible:bg-muted focus-visible:outline-none"
            >
              <TableCell className="pl-[22px]">
                <p className="truncate text-sm font-medium leading-[19px] text-foreground">{p.communityname}</p>
                <p className="mt-0.5 truncate text-[12.5px] text-muted-foreground">{tipoTexto(p)}</p>
              </TableCell>
              <TableCell className="hidden 2xl:table-cell">
                <p className="truncate text-[13.5px] text-foreground">{p.buildingaddress || "Sin dirección"}</p>
                <p className="mt-0.5 truncate text-[12.5px] text-muted-foreground">{[p.comuna, p.region].filter(Boolean).join(", ") || "—"}</p>
              </TableCell>
              <TableCell>
                <p className={cn("truncate text-[13.5px]", p.adminname ? "text-foreground" : "text-destructive")}>{p.adminname || "Sin nombre"}</p>
                <p className={cn("mt-0.5 truncate text-[12.5px]", p.adminemail ? "text-muted-foreground" : "text-destructive")}>{p.adminemail || "Sin email"}</p>
              </TableCell>
              <TableCell className="hidden truncate text-[13.5px] text-subtle xl:table-cell">{p.vendedor || "—"}</TableCell>
              <TableCell>
                <Estado prospecto={p} />
              </TableCell>
              <TableCell>
                <p className="whitespace-nowrap text-[13.5px] text-foreground">{fechaIngreso(p.created_at)}</p>
                <p className="mt-0.5 text-[12.5px] text-muted-foreground">{haceTexto(p.created_at)}</p>
              </TableCell>
              <TableCell className="pr-[22px]">
                <div className="flex items-center justify-end gap-2">
                  <PasoButton prospecto={p} advancing={advancingId === p.id} onAdvance={onAdvance} />
                  <ChevronRight className="h-4 w-4 shrink-0 text-faint transition-colors group-hover:text-foreground" strokeWidth={2} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>

    <ul className="flex flex-col gap-2.5 lg:hidden">
      {prospectos.map((p) => (
        <li key={p.id}>
          <div
            role="button"
            tabIndex={0}
            onClick={() => onOpen(p)}
            onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && onOpen(p)}
            className="flex cursor-pointer flex-col gap-3 rounded-[20px] bg-card p-4 shadow-card"
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-foreground">{p.communityname}</p>
                <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                  {tipoTexto(p)} · {haceTexto(p.created_at)}
                </p>
              </div>
              <Estado prospecto={p} />
            </div>
            <p className="break-words text-[13.5px] text-subtle">
              <span className={cn(!p.adminname && "text-destructive")}>{p.adminname || "Sin nombre"}</span> ·{" "}
              <span className={cn(!p.adminemail && "text-destructive")}>{p.adminemail || "Sin email"}</span>
            </p>
            <PasoButton prospecto={p} advancing={advancingId === p.id} onAdvance={onAdvance} className="h-11 w-full rounded-[13px] text-sm" />
          </div>
        </li>
      ))}
    </ul>
  </>
);

export default ProspectosTable;
