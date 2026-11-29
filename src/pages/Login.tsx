import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Key, Loader2, Lock, ShieldCheck, Mail } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(email, password);
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-background font-sans overflow-hidden">
      {/* Header Corporativo Discreto */}
      <header className="w-full h-[72px] border-b border-border bg-card flex items-center px-6 shrink-0 z-10">
        <img
          src="/kristalina-logo.png"
          alt="Kristalina Logo"
          className="h-auto max-h-10 w-auto object-contain"
        />
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-[400px]">
          <Card className="overflow-hidden rounded-xl">
            <CardHeader className="pt-8 pb-4">
              <div className="flex justify-center mb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border bg-card">
                  <Lock className="w-5 h-5 text-primary" strokeWidth={1.75} />
                </div>
              </div>
              <CardTitle className="text-xl font-semibold tracking-tight text-center text-foreground">Acceso al portal</CardTitle>
              <CardDescription className="text-center text-sm mt-1 text-muted-foreground">
                Ingresa tus credenciales autorizadas
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4 px-8">
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center px-0.5">
                    <Label
                      htmlFor="email"
                      className="text-sm font-medium text-foreground"
                    >
                      Usuario o email
                    </Label>
                  </div>
                  <div className="relative group">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="nombre.apellido@empresa.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={isLoading}
                      className="pl-10 h-11 border-border focus-visible:ring-ring rounded-lg bg-card transition-all placeholder:text-muted-foreground text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center px-0.5">
                    <Label
                      htmlFor="password"
                      className="text-sm font-medium text-foreground"
                    >
                      Contraseña
                    </Label>

                  </div>
                  <div className="relative group">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={isLoading}
                      className="pl-10 h-11 border-border focus-visible:ring-ring rounded-lg bg-card transition-all text-sm"
                    />
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex flex-col gap-4 pt-4 pb-8 px-8">
                <Button
                  type="submit"
                  className="w-full h-11 rounded-lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Ingresando...
                    </>
                  ) : (
                    "Ingresar"
                  )}
                </Button>

                {/* Indicador de Seguridad */}
                <div className="flex items-center justify-center gap-2 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-success" />
                  <span className="text-xs font-medium text-muted-foreground">
                    Conexión segura
                  </span>
                </div>
              </CardFooter>
            </form>
          </Card>
        </div>
      </main>

      {/* Pie de Página */}
      <footer className="w-full py-4 border-t border-border bg-card shrink-0">
        <div className="container mx-auto px-6 flex flex-col items-center gap-1">
          <p className="text-xs text-muted-foreground font-medium">
            © 2026 Kristalina S.A. | Todos los derechos reservados
          </p>
          <div className="flex items-center gap-2">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-success"></span>
            <p className="text-xs font-medium text-muted-foreground">
              v4.2.0-Enterprise
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Login;
