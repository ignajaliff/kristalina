
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-field text-sm font-medium ring-offset-background transition-[background-color,border-color,color,filter,transform,box-shadow] duration-200 active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:brightness-110",
        destructive:
          "bg-destructive text-destructive-foreground hover:brightness-110",
        // Descartar / acciones de riesgo secundarias: blanco con borde rojo suave
        "destructive-outline":
          "border border-destructive-border bg-card text-destructive hover:bg-destructive-soft",
        outline:
          "border border-input bg-card text-foreground hover:border-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-border",
        ghost: "text-subtle hover:bg-secondary hover:text-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        success: "bg-success text-success-foreground hover:brightness-110",
        // Emitir factura
        warning: "bg-warning text-warning-foreground hover:brightness-110",
        // Botón oscuro del panel global y del login
        graphite: "bg-graphite text-primary-foreground hover:brightness-125",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 px-3 text-[13.5px]",
        lg: "h-12 rounded-[14px] px-6 text-[15px]",
        // Acción principal al pie de un formulario
        xl: "h-14 rounded-[18px] px-7 text-base shadow-glow",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  isLoading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, isLoading, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    // If loading, render a loading state
    const content = isLoading ? (
      <>
        <span className="h-4 w-4 border-2 border-current border-r-transparent rounded-full animate-spin mr-2" />
        <span>Cargando...</span>
      </>
    ) : (
      children
    );
    
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {content}
      </Comp>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
