import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-[42px] w-full rounded-field border border-border bg-muted px-3.5 text-sm text-foreground transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-faint focus-visible:border-subtle focus-visible:bg-card focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground aria-[invalid=true]:border-destructive aria-[invalid=true]:bg-destructive-soft",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
