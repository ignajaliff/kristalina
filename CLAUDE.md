# CLAUDE.md — Hoja de ruta del proyecto

> Este archivo es leído automáticamente por Claude al iniciar cualquier conversación en este proyecto.
> Contiene el contexto del sistema, las decisiones tomadas y el estado actual del desarrollo.
> **Mantenerlo actualizado es obligatorio** — es la memoria del proyecto entre sesiones.

---

## Proyecto

**Nombre**: Kristalina
**Tipo**: Sistema de gestión a medida
**Cliente**: Kristalina
**Desarrollado por**: Nuvvora
**Inicio**: 2025-06 (arrancó en Lovable; desde 2026-06 se desarrolla directo en el repo)

### Descripción del sistema

Sistema de gestión interno para Kristalina. Cubre el circuito comercial (prospectos, presupuestos con PDF, aceptación y contratos) y la gestión posterior de cada edificio/cliente: pagos mensuales, gestiones, reportes con fotos en PDF y envío de emails a los contactos. Lo usan administradores y vendedores.

---

## Reglas del proyecto

Este proyecto respeta estrictamente los siguientes documentos. Leerlos antes de hacer cualquier cambio:

* [ai-pmp/rules.txt](ai-pmp/rules.txt) — Stack, arquitectura general y reglas de código
* [ai-pmp/frontend-rules.txt](ai-pmp/frontend-rules.txt) — Componentes, formularios, estado y UI
* [ai-pmp/supabase-rules.txt](ai-pmp/supabase-rules.txt) — Base de datos, RLS, seguridad y queries
* [ai-pmp/security-rules.txt](ai-pmp/security-rules.txt) — Signup, trampas de RLS, storage, hardening y auditoría
* [ai-pmp/error-handling.txt](ai-pmp/error-handling.txt) — Manejo de errores y estados de carga
* [ai-pmp/naming-rules.txt](ai-pmp/naming-rules.txt) — Convenciones de nombres
* [ai-pmp/git-rules.txt](ai-pmp/git-rules.txt) — Commits y ramas
* [ai-pmp/cloudflare-rules.txt](ai-pmp/cloudflare-rules.txt) — Deploy en Cloudflare Workers: versiones, wrangler.jsonc, headers, límites, variables

> Proyecto heredado (nació en Lovable): el código existente no sigue todavía todas las reglas de estructura del kit. El código **nuevo** sí las sigue. Ver "Decisiones técnicas" para las diferencias aceptadas.

---

## Stack del proyecto

* React 18.3 + Vite 7 + TypeScript (`strict: false`, heredado)
* Node.js 22 LTS (fijado en `.nvmrc`)
* Tailwind CSS v3.4 + postcss (`tailwind.config.ts`) + shadcn/ui. Tipografía Geist (Google Fonts, en `index.html`)
* Supabase (auth + base de datos + storage + Edge Function `send-email`)
* TanStack React Query
* React Hook Form + Zod
* React Router v6
* jsPDF (+ html2canvas) para PDFs de presupuestos, contratos y reportes
* Deploy: Cloudflare Workers con static assets (wrangler 4.x)

> Las diferencias con `ai-pmp/rules.txt` (React 19, Tailwind v4, TS strict, estructura por features) están registradas en "Decisiones técnicas".

---

## Comandos

```
nvm use              → usar el Node de .nvmrc (22). Correrlo antes de build o deploy
npm run dev          → servidor de desarrollo en http://localhost:8080
npm run build        → tsc -b + vite build (debe pasar sin errores antes de entregar). Es el mismo build que corre Cloudflare
npx tsc --noEmit -p tsconfig.app.json → verificación de tipos (correr antes de entregar cualquier cambio)
npm run lint         → linter (tiene ~52 problemas heredados; no sumar nuevos)
npm run deploy       → build + wrangler deploy manual. SOLO si el usuario lo pide: producción se deploya por push a main
```

El build **falla a propósito** si faltan `VITE_SUPABASE_URL` o `VITE_SUPABASE_ANON_KEY` (ver `vite.config.ts`). En local van en `.env` (copiar `.env.example`).

---

## Módulos del sistema

| Módulo | Estado | Tablas Supabase | Notas |
|--------|--------|-----------------|-------|
| Auth y roles | Completo | `user_roles` | Login email + contraseña. Rutas `/admin/*` (administrador) y `/seller/*` (vendedor) con `ProtectedRoute` |
| Dashboard | Completo | `presupuestos`, `prospectos`, `contratos`, `gestion`, `pagos` | Panel global (`/admin/global`, primera pantalla del admin), dashboard por servicio y dashboard del vendedor. Código en `src/features/dashboard/`. Solo K-1 tiene datos; Klean y Katharos se muestran vacíos |
| Captura cliente | Completo | `prospectos` | Asistente de 4 pasos compartido por admin y vendedor. Código en `src/features/prospectos/captura/` |
| Prospectos | Completo | `prospectos` | Admin: lista `/admin/clientes` (en el menú "Prospectos"), detalle editable `/admin/clientes/:id` y envío de presupuesto `/admin/clientes/:id/presupuesto`. Código en `src/features/prospectos/`. El vendedor usa las mismas páginas bajo `/seller/clientes` |
| Presupuestos | Completo | `presupuestos` | PDF con jsPDF, se sube al bucket `presupuestos-pdf` y se envía por email / webhook n8n |
| Presupuestos y contratos | Completo | `presupuestos`, `contratos` | Un solo CRM en `/admin/presupuestos` (y `/seller/presupuestos`): lista por etapas, detalle con línea de tiempo, aceptar presupuesto (genera contrato en PDF) y configuración de pagos |
| Carga directa de cliente | Completo | `prospectos`, `presupuestos`, `contratos` | Página `/admin/presupuestos/carga-directa` (botón en Presupuestos y contratos). Crea cliente + presupuesto aceptado + contrato en un paso. Código en `src/features/contratos/` |
| Gestión de pagos | Completo | `pagos`, `gestion` | Estado de pago al día 28, envío de email |
| Edificios | Completo | `gestion`, `pagos`, `reportes` | Detalle por edificio, reportes con fotos ilimitadas en PDF, envío por email |
| Emails | Completo | `emails` | Vía Edge Function `send-email` (no está en este repo) |
| Recordatorios de facturación | Completo | `pagos`, `gestion`, `emails` | Edge Function `recordatorio-facturas` (no está en este repo) disparada por `pg_cron`: día 28 y día 1, 13:00 UTC |
| Aviso de versión nueva | Completo | — | `useVersionCheck` + `/version.json` (ver Decisiones técnicas) |

Estados posibles: `Pendiente` / `En desarrollo` / `UI lista` / `Completo`

### Páginas y rutas

Cada pantalla es un archivo de `src/pages/`. Rutas en `src/App.tsx`.

| Pantalla | Ruta | Archivo |
|----------|------|---------|
| Login | `/login` | `Login.tsx` |
| Panel global (3 servicios) | `/admin/global` | `DashboardGlobal.tsx` |
| Dashboard Kristalina K-1 | `/admin` | `AdminDashboard.tsx` |
| Dashboard Klean / Katharos | `/admin/servicio/:servicio` | `DashboardServicio.tsx` |
| Dashboard vendedor | `/seller`, `/seller/dashboard` | `SellerDashboardMain.tsx` |
| Captura cliente (admin) | `/admin/prospects` | `ProspectForm.tsx` |
| Captura cliente (vendedor) | `/seller/prospects` | `SellerProspects.tsx` |
| Prospectos: lista | `/admin/clientes`, `/seller/clientes` | `Clientes.tsx` |
| Prospecto: detalle y edición | `…/clientes/:id` | `ProspectoDetalle.tsx` |
| Enviar presupuesto | `…/clientes/:id/presupuesto` | `EnviarPresupuesto.tsx` |
| Presupuestos y contratos: lista | `/admin/presupuestos`, `/seller/presupuestos` | `Presupuestos.tsx` |
| Presupuesto y contrato: detalle | `…/presupuestos/:id` (id del presupuesto) | `PresupuestoDetalle.tsx` |
| Aceptar presupuesto (genera contrato) | `…/presupuestos/:id/aceptar` | `AceptarPresupuesto.tsx` |
| Configuración de pagos (migra a Gestión) | `/admin/presupuestos/:id/pagos` | `ConfigurarPagos.tsx` |
| Carga directa de cliente | `/admin/presupuestos/carga-directa` | `CargaDirecta.tsx` |
| Gestión de pagos: lista | `/admin/gestion` | `GestionPagos.tsx` |
| Detalle del edificio en pagos (fecha e historial) | `/admin/gestion/:id/editar` | `EditarGestion.tsx` |
| Confirmar pago | `/admin/gestion/:id/pagos/:mes/confirmar` | `ConfirmarPago.tsx` |
| Emitir factura | `/admin/gestion/:id/pagos/:mes/emitir-factura` | `EmitirFactura.tsx` |
| Gestión de edificios: lista | `/admin/edificios` | `GestionEdificiosNew.tsx` |
| Edificio: detalle (pestañas `?tab=`) | `/admin/edificios/:id` | `EdificioDetail.tsx` |
| Pago del mes | `/admin/edificios/:id/pagos/:mes` | `PagoDetalle.tsx` |
| Cargar factura de un pago | `/admin/edificios/:id/pagos/factura` | `CargarFacturaPago.tsx` |
| Nuevo reporte (asistente) | `/admin/edificios/:id/reportes/nuevo` | `NuevoReporte.tsx` |
| Página no encontrada | `*` | `NotFound.tsx` |

Las rutas anteriores (`…/quotes`, `…/quotes/:id`, `…/quotes/:id/aceptar`, `…/accepted-quotes`, `/admin/accepted-quotes/carga-directa`, `/admin/accepted-quotes/:id/editar`) redirigen a las nuevas desde `src/App.tsx`.

---

## Base de datos — Tablas creadas

```
- user_roles    → rol de cada usuario (enum app_role: administrador | vendedor)
- prospectos    → prospectos / clientes y sus contactos
- presupuestos  → presupuestos enviados (PDF en storage)
- contratos     → contratos generados al aceptar un presupuesto
- gestion       → gestión de cada edificio/cliente activo
- pagos         → pagos mensuales por edificio
- reportes      → reportes de servicio con fotos (PDF)
- emails        → registro de emails enviados
```

Funciones: `has_role()`, `get_user_role()` (equivalentes a `tiene_rol()` del kit).
Storage: bucket `presupuestos-pdf` (público, se usa `getPublicUrl`).

---

## Deploy (Cloudflare)

Detalle en `ai-pmp/cloudflare-rules.txt`. Antes se deployaba con Docker + nginx en CapRover (eliminado el 2026-11-18).

| Dato | Valor |
|------|-------|
| Nombre del Worker (`name` en `wrangler.jsonc`) | `kristalina` |
| URL de producción | https://kristalina.nuvvora.com |
| Dominio custom | `kristalina.nuvvora.com` (zona `nuvvora.com` en Cloudflare; declarado en `routes` de `wrangler.jsonc`) |
| Dominio anterior | `kristalina.provves.com` (CapRover). Los emails viejos tienen el logo apuntando ahí |
| URL workers.dev | https://kristalina.ignaciojaliff29.workers.dev |
| Rama de producción | `main` |
| Patrón de previews | https://*-kristalina.ignaciojaliff29.workers.dev. Workers Builds no las genera al pushear una rama: se suben a mano con `npx wrangler versions upload --preview-alias <alias>` y se borran por API (`DELETE /accounts/{cuenta}/workers/workers/kristalina/versions/{id}`) |
| Fecha del primer deploy | 2026-11-18 (manual con `npm run deploy`) |

- [x] `.nvmrc`, `wrangler.jsonc` (sin `main`) y `public/_headers` creados
- [x] Dominio `kristalina.nuvvora.com` conectado al Worker
- [x] Repo conectado a Workers Builds (build: `npm run build`, deploy: `npx wrangler deploy`)
- [x] Build Variables cargadas: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (y nada más)
- [ ] Supabase → URL Configuration: Site URL `https://kristalina.nuvvora.com` + Redirect URLs de producción, previews y `http://localhost:8080/**`
- [ ] Probado en la URL real: login, recarga en `/admin/edificios`, link directo a `/admin/edificios/[id]`, PDFs con logo y firma, envío de email, consola limpia
- [ ] Rollback probado una vez desde Deployments
- [ ] Servidor de CapRover apagado (recién después de validar todo lo anterior)

## Roles del sistema

| Rol | Permisos |
|-----|----------|
| administrador | Acceso total: prospectos, clientes, presupuestos, contratos, pagos, edificios, reportes |
| vendedor | Sus prospectos, clientes, presupuestos y presupuestos aceptados (`/seller/*`) |

**Alta de usuarios**: no hay página de registro en la app; los usuarios se crean desde el dashboard de Supabase. [Confirmar que el signup público está deshabilitado — security-rules.txt §1]

---

## Checklist de seguridad

- [ ] Signup público deshabilitado en el dashboard (verificar `disable_signup` — ver security-rules.txt §1)
- [ ] Ninguna política `FOR ALL` para lecturas, ninguna con `(true)`, ninguna que dependa solo de `auth.uid() IS NOT NULL`
- [ ] Buckets de storage privados + signed URLs para datos de clientes (hoy `presupuestos-pdf` es público — ver deuda técnica)
- [ ] Tabla `user_roles` con RLS propio: nadie puede modificar su rol desde el cliente
- [ ] Funciones `has_role()` / `get_user_role()` con `SECURITY DEFINER`, `search_path` fijo y `REVOKE FROM anon`
- [ ] Toda tabla: RLS habilitado + `WITH CHECK` en políticas de escritura
- [ ] Campos de dinero en `numeric(12,2)` — nunca float
- [ ] Después de cada cambio de schema: correr `get_advisors` del MCP y corregir alertas
- [x] `public/_headers` con los headers de seguridad base (ver cloudflare-rules.txt §3)
- [x] `.env` fuera del repo (se destrackeó el 2026-11-18) y `.env.example` commiteado
- [ ] Build Variables de Cloudflare sin service key; Site URL de Supabase apuntando a producción

---

## Decisiones técnicas tomadas

* **Versiones heredadas que se mantienen** (registradas según rules.txt): React 18.3 (subir a 19 exige actualizar `react-day-picker`, `vaul`, `next-themes` y probar todo), Tailwind v3.4 + postcss (el kit lo permite para proyectos viejos), TypeScript `strict: false`. Vite quedó en 7 (el kit pide 7 o superior); Vite 8 cambia el bundler a Rolldown y se evalúa aparte.
* **Estructura por tipo** (`pages/`, `components/`, `utils/`) en vez de `features/`: herencia de Lovable. No se reestructura de golpe; lo nuevo puede ir en `features/[dominio]/`.
* **`@vitejs/plugin-react` (Babel) en vez de `@vitejs/plugin-react-swc`**: el binario nativo de `@swc/core` no cargaba en Workers Builds ("Failed to load native binding"). El bundle de producción es idéntico; no volver a SWC sin probarlo antes en una preview.
* **`build.target` fijo** en `vite.config.ts` a los navegadores que soportaba Vite 5 (`chrome87`, `safari14`, etc.) para no dejar afuera equipos viejos al subir a Vite 7.
* **Aviso de versión nueva**: Vite emite `dist/version.json` y embebe la misma versión en el bundle (`__APP_VERSION__`). `public/_headers` sirve `/version.json` con `no-store`; el HTML ya sale de Cloudflare con `max-age=0, must-revalidate`. Si se toca `_headers`, no cachear `/version.json`.
* **Supabase por variables de entorno**: `src/integrations/supabase/client.ts` lee `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. `vite.config.ts` frena el build si faltan o si la anon key no sirve (incompleta, con comillas, de otro proyecto, de rol distinto a `anon`, o rechazada por Supabase), así un deploy con variables malas nunca reemplaza a producción. Origen: el 2026-11-18 la clave se cargó en Cloudflare sin su primer carácter y el login dio "Invalid API key".
* **Carga directa** (`src/features/contratos/`, primera feature con la estructura del kit): guarda exactamente las mismas formas de datos que "Enviar presupuesto" y "Aceptar presupuesto", así "Modificar estados" migra el cliente a Gestión sin cambios. Los contratos creados así llevan `datos_contrato.origen = "carga_directa"` y los datos legales vacíos: si no tienen archivo, la tabla no ofrece descargar el PDF de plantilla. Si falla un paso, se borra el prospecto (cascada) y los archivos subidos.
* **Excepción a "public/ solo favicon y logo"**: `public/firmaARM.jpg` se queda porque jsPDF la carga por URL para firmar presupuestos, contratos y reportes.
* **Logo de los emails hardcodeado** a `https://kristalina.nuvvora.com/kristalina-logo.png?v=2` (en `src/features/presupuestos/emailTemplate.ts`, `src/features/pagos/facturaEmail.ts` y `src/features/edificios/reportes/reporteEmail.ts`). Si cambia el dominio, cambiar las tres. Los emails enviados antes del 2026-11-18 apuntan a `kristalina.provves.com` y pierden el logo cuando se apague CapRover.
* **Webhooks n8n** llamados desde el navegador con `mode: "no-cors"` (presupuestos, clientes y pagos): no dependen del dominio. La Edge Function `send-email` tiene CORS `*`: tampoco.
* **Sistema visual (rediseño de Claude Design, 2026-11-30)**: reemplaza al rediseño del 2026-11-28. Lienzo gris frío, tarjetas blancas sin borde (sombra + anillo), tinta azul noche, tipografía Geist con títulos de 40px en peso 400 y cifras nunca en negrita (`kr-title`, `kr-figure`). Toda la paleta vive en las variables de `src/index.css` y se usa por tokens (`bg-primary`, `text-subtle`, `bg-success-soft`, `bg-state-paid`…), nunca con hex ni con la paleta de Tailwind. Estados de pago: verde = pagado, rojo = vencido, celeste (`info`) = no en fecha, ámbar (`warning`) = factura no emitida, índigo (`invoice`) = factura emitida. Piezas comunes en `src/components/layout/`: `PageShell` (título sobre el lienzo; `onBack` + `breadcrumb` + `status` en páginas internas; `fit` = una sola pantalla en escritorio), `AppSidebar`, `SectionCard`, `StatusPill`, `FilterPills`, `SearchField`, `FilterSelect`, `UnsavedBar`, `ExitDialog` + `useExitGuard`, `PreviewDialog`, `FinalActionCard`, `WizardCard`/`StepRail`, `StripedBar`, `PageState`. Los prototipos originales están en el zip "Kristalina Sistema rediseño" (no versionado).
* **Tres servicios, un solo sistema**: Kristalina K-1, Kristalina Klean y Katharos (`src/features/servicios/`). El servicio activo sale de la ruta (`/admin/global` = panel global, `/admin/servicio/klean|katharos`, el resto = K-1) y se marca en `<html data-servicio>`, que cambia `--primary`, `--accent` y el degradado de marca. Hoy solo K-1 tiene datos y módulos: no existe columna `servicio` en la base, así que Klean y Katharos muestran su dashboard en cero ("Sin datos todavía") y el panel global suma solo K-1. Sumarles datos reales exige agregar esa columna a `gestion`, `pagos`, `prospectos` y `presupuestos`.
* **Patrón de páginas internas**: sin botón Cancelar. Al editar aparece la barra flotante `UnsavedBar` ("Cambios sin guardar" / "Guardar cambios") y, si se sale con cambios, el popup `ExitDialog` (Guardar y salir / Descartar / Seguir editando). Los formularios terminan en una `FinalActionCard` con los checks de lo que falta y el botón grande. `useExitGuard` solo cubre el botón de volver y el cierre de pestaña: el menú lateral navega sin avisar (la app usa `BrowserRouter`, sin `useBlocker`).
* **Popups permitidos (2026-11-30)**: el sistema sigue sin `Dialog`, `AlertDialog`, `Sheet` ni `window.confirm`; toda acción es una página con ruta propia. Excepciones: el aviso al salir con cambios (`ExitDialog`), las vistas previas de email (`PreviewDialog`, siempre con el HTML real que se envía) y el menú lateral en celular (`MobileDrawer`). Las tres pasan por `src/components/layout/Modal.tsx` o `ui/sheet`.
* **Presupuestos y contratos unificados**: la lista une `presupuestos` y `contratos` por `prospecto_id` (`src/features/presupuestos/registro.ts`). Etapas: "Presupuesto enviado" (`estado = "Enviado"`, sin contrato), "Contrato por firmar" (aceptado, contrato sin firmar), "Instalación pendiente" (`estado_contrato = "Contrato firmado"`). Marcar "Instalación completada" no se guarda sola: se confirma en la página de configuración de pagos, que corre la misma migración a Gestión de siempre (`useModificarContrato`). El vendedor ve lista y detalle de sus registros y puede aceptar presupuestos; no edita contratos.
* **Dashboards con datos reales**: los indicadores salen de `gestion` + `pagos` con la misma lógica de estados de `src/features/pagos/estado.ts`. Pesos y UF nunca se suman. "Edificios en gestión" cuenta filas de `gestion` (antes contaba contratos instalados, que se borran al migrar).
* **Prospectos compartidos por admin y vendedor**: `Clientes.tsx`, `ProspectoDetalle.tsx` y `EnviarPresupuesto.tsx` sirven a los dos roles; `useProspectosScope` resuelve la base de rutas (`/admin/clientes` o `/seller/clientes`) y filtra por `vendedor_id` al vendedor. En el envío, el documento es "Hecho manualmente" por defecto y el botón de crear queda deshabilitado hasta subir el archivo; "Automático" usa la plantilla (`doc_presupuesto` queda vacío). Los montos se piden siempre porque alimentan el contrato y la gestión.
* **"Emisión de factura" rige desde el mes 1 (2026-12-02)**: antes el mes 1 se guardaba con `es_inmediato = true` y se confirmaba directo; ahora `generatePagosJson` lo guarda con `false` y pasa por emitir factura como el resto. Los mes 1 viejos ya pagados quedaron con `true` (no afecta). La Edge Function `recordatorio-facturas` ya excluye solo `es_inmediato = true`, así que el mes 1 entra en los recordatorios sin cambios.
* **Cambiar el método de cobro desde la ficha rehace los pagos pendientes (2026-12-02)**: `reajustarPagosPendientes` (`src/features/edificios/cambioMetodoCobro.ts`) aplica la regla de `generatePagosJson` a los pagos no pagados: a Emisión de factura → `es_inmediato = false` y mes 2+ al día 1; a Inmediato → pide el día de pago y mueve el mes 2+ a ese día. El mes 1 conserva su fecha y los pagados no se tocan. Origen: EDIFICIO ONCE se cargó como Inmediato (día 5), se pasó a Emisión de factura y los pagos quedaron con la regla vieja.
* **Restos de Lovable**: `lovable-tagger` (solo en `npm run dev`) y el script `cdn.gpteng.co/gptengineer.js` en `index.html`. No afectan el deploy; se pueden quitar si ya no se usa Lovable.

---

## Estado actual del desarrollo

**Última sesión**: 2026-11-30
**Próximo paso**: probar en producción los guardados del rediseño con login real (ver pendientes); cerrar las políticas RLS abiertas (ver deuda técnica); confirmar las URLs en Supabase y apagar CapRover.

**Lo que está funcionando**:
* Todos los módulos de la tabla
* Build con Node 22 + Vite 7 verificado; servido probado con `wrangler dev` (rutas SPA, `_headers`, `version.json`, logo y firma)

**Lo que está pendiente**:
* Rediseño del 2026-11-30: en producción desde ese día (merge de `feature/rediseno-claude-design` a `main`). Probado contra la base real solo en lectura: todas las rutas de admin y vendedor cargan sin errores, el login responde y las rutas viejas redirigen. **Falta probar con login real todos los guardados** (prospecto, presupuesto, aceptar, contrato y migración a Gestión, carga directa, confirmar pago, emitir factura, cargar factura) y el reporte completo: en la prueba local llegó hasta generar el PDF, pero la subida al bucket exige sesión autenticada. Si algo falla, rollback desde Deployments en Cloudflare
* Decidir si Klean y Katharos llevan datos propios (columna `servicio`)
* Login: la secuencia "Bienvenida, [nombre]" del diseño no se hizo porque exige tocar `AuthContext`
* Apagado de CapRover (después de validar producción)

**Problemas conocidos o deuda técnica**:
* **RLS abierto (grave)**: todas las políticas de `prospectos`, `presupuestos`, `contratos`, `gestion`, `pagos`, `reportes` y `emails` son `USING (true)` / `WITH CHECK (true)` para el rol `public`. Cualquiera con la anon key (que viaja en el bundle) puede leer, modificar y borrar esos datos sin iniciar sesión. Solo `user_roles` está bien protegida. Corregir según security-rules.txt §2.
* **Supabase se pausa solo por inactividad** (se pausó del 2026-11-25 al 2026-11-27 tras 7 días sin uso). Pausado no anda el login ni corren los recordatorios de `pg_cron`. Se evita pasando el proyecto a un plan pago.
* La Edge Function `recordatorio-facturas` tiene el logo hardcodeado a `kristalina.provves.com`: cambiarlo a `kristalina.nuvvora.com` antes de apagar CapRover. Además tiene `verify_jwt: false` (cualquiera puede dispararla).
* Bucket `presupuestos-pdf` público con `getPublicUrl` (security-rules.txt §3). Pasarlo a privado rompe los links ya enviados por email: requiere plan aparte.
* Archivos de más de 300 líneas: `contractPdfGenerator.ts`, `reportPdfGenerator.ts`, `pdfGenerator.ts` (las páginas ya están todas por debajo).
* Bundle principal de ~1,8 MB sin code-splitting (`React.lazy` por página pendiente).
* `src/features/presupuestos/hooks/useEnviarPresupuesto.ts` y `src/features/pagos/hooks/useConfirmarPago.ts` usan una URL `webhook-test` de n8n (solo responde con el workflow en modo test).
* Colores hardcodeados y `console.error` sin `import.meta.env.DEV` en código heredado.
* ~52 problemas de lint heredados (casi todos en `src/components/ui/` y los generadores de PDF).
* `src/features/edificios/components/PagoUi.ts` repite helpers de estado y fecha de `estadoActual.ts` y `formato.ts`: unificarlos.
* Los montos de Gestión de pagos usan el separador de miles del navegador; dashboards y edificios fuerzan formato chileno.

---

## Instrucciones para la IA

1. **Antes de escribir cualquier código**, leer los documentos de `ai-pmp/` referenciados arriba.
2. **No empezar nuevos módulos** sin que el usuario lo indique explícitamente.
3. **Antes de entregar cualquier cambio**: correr `npx tsc --noEmit -p tsconfig.app.json` y verificar que no hay imports rotos ni errores. Si el cambio es grande, verificar también que `npm run build` pasa.
4. **Si hay ambigüedad** en un requerimiento, preguntar antes de implementar.
5. **No agregar dependencias nuevas** sin consultarlo primero.
6. **Actualizar la tabla de módulos** de este archivo cuando se complete uno.
7. **El límite es 300 líneas por archivo** — si se supera, dividir en subarchivos o componentes. No agrandar los archivos heredados que ya lo superan.
8. **Nunca leer, imprimir ni commitear el contenido de `.env`** ni de ningún archivo con credenciales.
9. **Después de cualquier cambio de schema en Supabase**, correr `get_advisors` del MCP y corregir las alertas de seguridad antes de dar por terminada la tarea.
10. **Al terminar una sesión de trabajo**, actualizar la sección "Estado actual del desarrollo" de este archivo.
11. **Nunca correr `wrangler deploy` ni `npm run deploy`** sin que el usuario lo pida explícitamente en esa misma sesión. Producción se deploya por push a `main`.
12. **Si un cambio toca `wrangler.jsonc`, `public/_headers`, `.nvmrc` o variables `VITE_*`**, repasar el checklist de `cloudflare-rules.txt` §8 antes de darlo por terminado.

---

## Cómo actualizar este archivo

* **Al terminar un módulo** → cambiar su estado en la tabla de módulos
* **Al crear una tabla nueva** → agregarla en "Base de datos"
* **Al tomar una decisión técnica importante** → registrarla en "Decisiones técnicas"
* **Al terminar una sesión** → actualizar "Estado actual del desarrollo"
* **Al hacer el primer deploy** → completar la sección "Deploy (Cloudflare)"
