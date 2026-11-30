import type { ReactNode } from "react";
import type { Control, ControllerRenderProps, FieldPath } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import type { CapturaValues } from "./schema";

/** Clases de los campos del asistente: 46px y texto de 15px. */
export const capturaInputClass = "h-[46px] text-[15px]";

interface CapturaFieldProps<N extends FieldPath<CapturaValues>> {
  control: Control<CapturaValues>;
  name: N;
  label: string;
  className?: string;
  children: (field: ControllerRenderProps<CapturaValues, N>) => ReactNode;
}

/** Campo del asistente: etiqueta chica arriba, control y mensaje de error del schema debajo. */
const CapturaField = <N extends FieldPath<CapturaValues>>({ control, name, label, className, children }: CapturaFieldProps<N>) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem className={cn("flex min-w-0 flex-col gap-2 space-y-0", className)}>
        <FormLabel className="text-[13px] font-medium leading-[18px] text-subtle">{label}</FormLabel>
        <FormControl>{children(field)}</FormControl>
        <FormMessage className="text-[12.5px] font-normal" />
      </FormItem>
    )}
  />
);

export default CapturaField;
