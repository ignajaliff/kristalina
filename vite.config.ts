import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { componentTagger } from "lovable-tagger";

// ═══════════════════════════════════════════════════════════════════════════
// Versión del build
// ═══════════════════════════════════════════════════════════════════════════
// Se calcula una vez por build y se usa en dos lugares que tienen que coincidir:
//   1. __APP_VERSION__  → queda embebida dentro del bundle JS que corre en la
//      pestaña del usuario.
//   2. /version.json    → archivo suelto que Cloudflare sirve sin cachear
//      (ver public/_headers).
// El cliente compara ambas: si difieren, es que se desplegó algo nuevo y la
// pestaña abierta está corriendo código viejo.
//
// En Cloudflare se puede fijar VITE_APP_VERSION como Build Variable (por
// ejemplo con el hash del commit) para que un rebuild sin cambios no dispare
// el aviso. Si no está definida, se usa la fecha del build.
const APP_VERSION = process.env.VITE_APP_VERSION || String(Date.now());

// Emite /version.json dentro de dist/ con la versión de este build.
const versionFilePlugin = (version: string): Plugin => ({
  name: "kristalina-version-file",
  apply: "build",
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: "version.json",
      source: JSON.stringify({ version }, null, 2),
    });
  },
});

// ═══════════════════════════════════════════════════════════════════════════
// Variables de entorno obligatorias
// ═══════════════════════════════════════════════════════════════════════════
// Las VITE_* quedan dentro del bundle al buildear. Si falta alguna, el build
// pasaría igual y la app arrancaría rota contra Supabase. Por eso se frena el
// build: en Cloudflare un build fallido no reemplaza la versión en producción.
const REQUIRED_ENV = ["VITE_SUPABASE_URL", "VITE_SUPABASE_ANON_KEY"] as const;

const WHERE_TO_FIX =
  "En local van en .env (ver .env.example); en Cloudflare, en " +
  "Worker → Settings → Build → Build Variables and Secrets.";

const decodeJwtPart = (part: string): Record<string, unknown> | null => {
  try {
    return JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
  } catch {
    return null;
  }
};

// Devuelve el motivo por el que la clave no sirve, o null si tiene buena forma.
// Caso real (2026-11): la clave se pegó en Cloudflare sin su primer carácter,
// el build pasó y nadie pudo iniciar sesión ("Invalid API key").
const anonKeyProblem = (url: string, key: string): string | null => {
  if (key !== key.trim() || /["'\s]/.test(key)) return "tiene espacios o comillas";
  if (key.startsWith("sb_secret_")) return "es una clave secreta: nunca va en el frontend";
  if (key.startsWith("sb_publishable_")) return null;

  const parts = key.split(".");
  const header = parts.length === 3 ? decodeJwtPart(parts[0]) : null;
  const payload = parts.length === 3 ? decodeJwtPart(parts[1]) : null;
  if (!header || !payload) return "está incompleta o mal copiada (debe empezar con eyJ)";
  if (payload.role !== "anon") return `es de rol "${String(payload.role)}": debe ser la anon`;

  const projectRef = new URL(url).hostname.split(".")[0];
  if (payload.ref !== projectRef) return "es de otro proyecto de Supabase";
  return null;
};

const assertRequiredEnv = async (mode: string) => {
  // loadEnv lee .env y también process.env (las Build Variables de Cloudflare).
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const missing = REQUIRED_ENV.filter((key) => !env[key]);
  if (missing.length > 0) {
    throw new Error(`Faltan variables de entorno: ${missing.join(", ")}. ${WHERE_TO_FIX}`);
  }

  const url = env.VITE_SUPABASE_URL;
  const key = env.VITE_SUPABASE_ANON_KEY;
  const problem = anonKeyProblem(url, key);
  if (problem) {
    throw new Error(`VITE_SUPABASE_ANON_KEY ${problem}. ${WHERE_TO_FIX}`);
  }

  // Última palabra: preguntarle a Supabase. Solo frena si la rechaza de forma
  // explícita; si Supabase no responde, se avisa y el build sigue.
  try {
    const res = await fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: key },
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 401 || res.status === 403) {
      throw new Error(`VITE_SUPABASE_ANON_KEY fue rechazada por Supabase. ${WHERE_TO_FIX}`);
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("VITE_")) throw error;
    console.warn("[env] No se pudo verificar la clave contra Supabase; se continúa.");
  }
};

// https://vitejs.dev/config/
export default defineConfig(async ({ mode, command }) => {
  if (command === "build") await assertRequiredEnv(mode);

  return {
    server: {
      host: "::",
      port: 8080,
    },
    define: {
      __APP_VERSION__: JSON.stringify(APP_VERSION),
    },
    build: {
      // Mismos navegadores que soportaba Vite 5. Vite 7 subió el mínimo por
      // defecto y dejaría afuera equipos viejos (ej. iPhone con Safari 14-15).
      target: ["es2020", "edge88", "firefox78", "chrome87", "safari14"],
    },
    plugins: [
      react(),
      versionFilePlugin(APP_VERSION),
      mode === "development" && componentTagger(),
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
