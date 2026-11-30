import type { ElementType, InputHTMLAttributes } from "react";

interface LoginFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: ElementType;
}

/** Campo del login: 50px, icono a la izquierda y borde de tres colores al escribir. */
const LoginField = ({ label, icon: Icon, id, ...props }: LoginFieldProps) => (
  <label htmlFor={id} className="flex flex-col gap-2">
    <span className="text-[13.5px] font-medium text-foreground">{label}</span>
    <span className="relative block">
      <Icon className="pointer-events-none absolute left-[15px] top-1/2 h-4 w-4 -translate-y-1/2 text-faint" strokeWidth={1.75} />
      <input id={id} {...props} className="login-field h-[50px] w-full rounded-[14px] pl-[42px] pr-3.5 text-[15px] text-foreground disabled:opacity-60" />
    </span>
  </label>
);

export default LoginField;
