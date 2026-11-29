import { ArrowRight, ChevronRight, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { ESTADO_LABEL, estadoBadgeClass, haceTexto, siguientePaso, tipoEdificioLabel, type Prospecto } from "../types";

interface ProspectosTableProps {
  prospectos: Prospecto[];
  onOpen: (prospecto: Prospecto) => void;
  onAdvance: (prospecto: Prospecto) => void;
  advancingId?: string;
}

const head = "h-11 px-4 text-xs font-medium text-muted-foreground";

/** Tabla de prospectos. Toda la fila abre el detalle; el botón ejecuta el próximo paso. */
const ProspectosTable = ({ prospectos, onOpen, onAdvance, advancingId }: ProspectosTableProps) => (
  <Card className="overflow-hidden rounded-xl">
    <Table>
      <TableHeader className="bg-muted/50">
        <TableRow className="hover:bg-transparent">
          <TableHead className={cn(head, "pl-6")}>Comunidad</TableHead>
          <TableHead className={cn(head, "hidden xl:table-cell")}>Ubicación</TableHead>
          <TableHead className={head}>Administrador</TableHead>
          <TableHead className={cn(head, "hidden lg:table-cell")}>Vendedor</TableHead>
          <TableHead className={head}>Estado</TableHead>
          <TableHead className={cn(head, "hidden md:table-cell")}>Ingreso</TableHead>
          <TableHead className={cn(head, "pr-6 text-right")}>Próximo paso</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {prospectos.map((p) => {
          const paso = siguientePaso(p.estado_contacto);
          const advancing = advancingId === p.id;
          return (
            <TableRow
              key={p.id}
              tabIndex={0}
              onClick={() => onOpen(p)}
              onKeyDown={(e) => e.key === "Enter" && onOpen(p)}
              className="group cursor-pointer focus-visible:bg-muted/50 focus-visible:outline-none"
            >
              <TableCell className="py-3.5 pl-6">
                <p className="font-medium text-foreground">{p.communityname}</p>
                <p className="text-xs text-muted-foreground">
                  {tipoEdificioLabel(p.buildingtype)}
                  {p.units > 0 && ` · ${p.units} unidades`}
                </p>
              </TableCell>
              <TableCell className="hidden max-w-[220px] py-3.5 xl:table-cell">
                <p className="truncate text-sm text-foreground">{p.buildingaddress || "Sin dirección"}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {[p.comuna, p.region].filter(Boolean).join(", ") || "—"}
                </p>
              </TableCell>
              <TableCell className="max-w-[220px] py-3.5">
                <p className="truncate text-sm text-foreground">{p.adminname}</p>
                <p className="truncate text-xs text-muted-foreground">{p.adminemail}</p>
              </TableCell>
              <TableCell className="hidden py-3.5 text-sm text-muted-foreground lg:table-cell">{p.vendedor || "—"}</TableCell>
              <TableCell className="py-3.5">
                <Badge className={cn("whitespace-nowrap font-medium", estadoBadgeClass(p.estado_contacto))}>
                  {ESTADO_LABEL[p.estado_contacto ?? ""] ?? p.estado_contacto}
                </Badge>
              </TableCell>
              <TableCell className="hidden py-3.5 md:table-cell">
                <p className="whitespace-nowrap text-sm text-foreground">
                  {new Date(p.created_at).toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" })}
                </p>
                <p className="text-xs text-muted-foreground">{haceTexto(p.created_at)}</p>
              </TableCell>
              <TableCell className="py-3.5 pr-6">
                <div className="flex items-center justify-end gap-2">
                  {paso && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 gap-1.5 whitespace-nowrap"
                      disabled={advancing}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAdvance(p);
                      }}
                    >
                      {advancing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                      {paso.label}
                      {!advancing && <ArrowRight className="h-3.5 w-3.5" />}
                    </Button>
                  )}
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-colors group-hover:text-foreground" />
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  </Card>
);

export default ProspectosTable;
