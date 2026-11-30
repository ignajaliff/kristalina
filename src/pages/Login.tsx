import { useState } from "react";
import { KeyRound, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import LoginField from "@/features/auth/LoginField";
import "@/features/auth/login.css";

/** Acceso al portal: sobre blanco puro y sin el color de ningún servicio (grafito con luces de los tres). */
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setError("");

    try {
      // `login` redirige al panel según el rol cuando las credenciales son válidas.
      await login(email, password);
    } catch (err) {
      if (import.meta.env.DEV) console.error("Error al iniciar sesión:", err);
      setError("No se pudo iniciar sesión. Revisa tu usuario y contraseña.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-card font-sans text-foreground">
      <main className="relative flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-[420px] animate-enter">
          <p className="login-wordmark mb-6 text-center text-[42px] font-semibold leading-[1.15] tracking-[-0.045em]">Kristalina</p>

          <form
            onSubmit={handleSubmit}
            className="relative overflow-hidden rounded-[28px] bg-card px-[34px] pb-7 pt-9 shadow-[0_1px_2px_hsl(var(--foreground)/0.04),0_0_0_1px_hsl(var(--foreground)/0.05),0_40px_80px_-48px_hsl(var(--foreground)/0.45)]"
          >
            {isLoading && (
              <div className="absolute inset-x-0 top-0 h-[3px] overflow-hidden" aria-hidden>
                <div className="absolute inset-0 animate-sweep bg-gradient-to-r from-k1-chart via-klean-chart to-katharos" />
              </div>
            )}

            <div className="bg-tri-ring mb-[22px] h-[54px] w-[54px] rounded-full p-0.5">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-card text-foreground">
                <Lock className="h-5 w-5" strokeWidth={1.75} />
              </div>
            </div>

            <h1 className="text-[30px] font-normal leading-[1.15] tracking-[-0.035em]">Acceso al portal</h1>
            <p className="mt-2 text-sm leading-5 text-muted-foreground">Ingresa tus credenciales autorizadas</p>

            <div className="mt-[26px] flex flex-col gap-4">
              <LoginField
                id="email"
                label="Usuario o email"
                icon={Mail}
                type="email"
                placeholder="nombre.apellido@empresa.com"
                autoComplete="username"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                required
                disabled={isLoading}
              />
              <LoginField
                id="password"
                label="Contraseña"
                icon={KeyRound}
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                required
                disabled={isLoading}
              />
              {error && (
                <p role="alert" className="-mt-1 text-[13px] text-destructive">
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="login-submit mt-[22px] flex h-[52px] w-full items-center justify-center gap-2.5 rounded-[15px] text-[15.5px] font-medium text-primary-foreground transition-transform duration-150 active:scale-[.985] disabled:cursor-wait"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isLoading ? "Ingresando..." : "Ingresar"}
            </button>

            <div className="mt-4 flex items-center justify-center gap-[7px]">
              <ShieldCheck className="h-3.5 w-3.5 text-success" strokeWidth={2} />
              <span className="text-[12.5px] font-medium text-muted-foreground">Conexión segura</span>
            </div>
          </form>
        </div>
      </main>

      <footer className="relative flex flex-col items-center gap-1 px-4 pb-[22px]">
        <p className="text-[12.5px] font-medium text-muted-foreground">© 2026 Kristalina S.A. | Todos los derechos reservados</p>
        <p className="flex items-center gap-[7px] text-[12.5px] font-medium text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-state-paid" />
          v4.2.0-Enterprise
        </p>
      </footer>
    </div>
  );
};

export default Login;
