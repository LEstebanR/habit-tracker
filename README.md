<p align="center">
  <img src="app/icon.svg" alt="Logo de Hoy también" width="96">
</p>

<h1 align="center">Hoy también</h1>

<p align="center">
  Una planilla para marcar tus hábitos cada día y ver cómo se llena tu año. En español e inglés.
</p>

<p align="center">
  <a href="https://habitos.lesteban.dev"><strong>Sitio en producción</strong></a> ·
  <a href="https://habitos.lesteban.dev/es/demo">Demo</a> ·
  <a href="https://github.com/LEstebanR/habit-tracker/issues">Issues</a> ·
  <a href="#correr-en-local">Correr en local</a>
</p>

<p align="center">
  <a href="https://github.com/LEstebanR/habit-tracker/actions/workflows/ci.yml"><img src="https://github.com/LEstebanR/habit-tracker/actions/workflows/ci.yml/badge.svg?branch=main" alt="Estado de CI"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/planilla-dark.webp">
  <img src=".github/readme/planilla-light.webp" alt="La planilla con los hábitos de hoy marcados, el sello del día completo y la hoja del mes">
</picture>

---

## Estado

> **En producción en [habitos.lesteban.dev](https://habitos.lesteban.dev).** Es una de las herramientas de [lesteban.dev](https://www.lesteban.dev), con repositorio propio.

## Qué es

Un registro de hábitos que funciona como una hoja de papel: hábitos en filas, días en columnas y una equis por cada día cumplido. Sin puntos, niveles ni insignias.

- **Hoy te toca:** lo pendiente del día, listo para marcar.
- **Hoja del mes** en pantallas grandes y **de la semana** en el celular. También se marcan días pasados.
- **Gráfico del año** como el de GitHub, para todos los hábitos o para uno.
- **Frecuencia por hábito:** a diario, en días fijos o de 1 a 6 veces por semana.
- **Rachas** en días o en semanas cumplidas. Pausar un hábito conserva la suya.
- **Eliminar** un hábito pregunta qué hacer con sus marcas: si se conservan, siguen en los gráficos con la fecha en que se eliminó.
- **Entrada con Google.** También se puede probar sin cuenta: la planilla vive en el navegador y pasa a la cuenta al entrar con Google.
- **Sin conexión** también se abre y se marca.
- **Recordatorio diario** opcional, solo si falta algo.
- **Asistentes:** Claude, ChatGPT y otros la manejan por [MCP](#servidor-mcp).
- **Datos propios:** se descargan en CSV y la cuenta se puede eliminar.

## Cómo funciona

```mermaid
flowchart LR
  A["Planilla sin cuenta"] -->|guarda| L[("Navegador")]
  L -->|al entrar con Google| B[("Postgres (Neon)")]
  C["Planilla con cuenta"] -->|marcas en cola| B
  D["Claude, ChatGPT…"] -->|"/mcp"| B
  E["Vercel, cada hora"] -->|"/api/reminders"| F["Aviso en el celular"]
  B --> E
```

1. **Marcar:** la equis aparece de inmediato y pasa por una cola en `localStorage` ([`lib/local.ts`](./lib/local.ts)). Sin conexión, espera ahí.
2. **Calcular:** las rachas salen de las marcas cada vez; no se guardan. La lógica está en [`lib/habits.ts`](./lib/habits.ts).
3. **Recordar:** cada hora se avisa a quien eligió esa hora y tiene algo pendiente, una vez al día. Si una ejecución falla, lo intenta hasta dos horas después.

Un día es siempre un texto `YYYY-MM-DD` en el calendario de quien usa la app, y se guarda como `DATE`: así una marca hecha de noche no salta al día siguiente.

## Stack

| Capa            | Elección                                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------------- |
| Framework       | [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript                                              |
| Estilos         | Tailwind CSS 4, con sistema propio (ver [`DESIGN.md`](./DESIGN.md))                                              |
| Base de datos   | [Neon](https://neon.tech) Postgres con Prisma 7 y migraciones en el repo                                         |
| Auth            | [better-auth](https://www.better-auth.com), solo con Google. También es el servidor de OAuth para los asistentes |
| Asistentes      | [Model Context Protocol](https://modelcontextprotocol.io), con tarjetas de MCP Apps                              |
| Avisos          | Web Push y un service worker propio ([`public/sw.js`](./public/sw.js))                                           |
| Tests           | [Vitest](https://vitest.dev)                                                                                     |
| CI              | GitHub Actions: formato, lint, tipos y tests                                                                     |
| Hosting         | [Vercel](https://vercel.com)                                                                                     |
| Package manager | [Bun](https://bun.sh)                                                                                            |

## Estructura del proyecto

```
app/
  [lang]/
    page.tsx            Portada, o la planilla si hay sesión
    planilla/           Planilla sin cuenta, guardada en el navegador
    demo/               Planilla de prueba; no guarda nada
    cuenta/             Recordatorio, descarga, salir y eliminar
    conectar/           Guía y permisos de los asistentes
    entrar/, autorizar/ Entrada con Google y permiso a un asistente
    privacidad/         Qué se guarda y quién lo procesa
    blog/               Artículos
  actions.ts            Server Actions
  mcp/                  Servidor MCP
  api/
    auth/[...all]/      Handler de better-auth
    export/             Descarga en CSV
    reminders/          Recordatorios, programados en vercel.json
components/
  planner.tsx           La planilla
  use-planner.ts        Su estado: cuenta, navegador o demo
content/blog/           Un archivo por artículo e idioma
lib/
  habits.ts             Frecuencias, rachas y pausas
  store.ts              Capa de datos, común a la app y al MCP
  mcp.ts                Tools para los asistentes
  reminders.ts          A quién avisar y con qué texto
  i18n.ts               Idiomas y rutas traducidas
mcp-app/                Tarjeta que ven los asistentes
prisma/                 Esquema y migraciones
public/sw.js            Uso sin conexión y avisos
proxy.ts                Idioma de cada ruta
DESIGN.md               Sistema de diseño
```

## Correr en local

Requiere [Bun](https://bun.sh) 1.3, Node 22 y una base de datos Postgres (una branch de [Neon](https://neon.tech) o Postgres local).

```bash
git clone https://github.com/LEstebanR/habit-tracker.git
cd habit-tracker
bun install
cp .env.example .env          # completar los valores (ver abajo)
bun run db:migrate
bun dev
```

Abrir http://localhost:3000. `/es/demo` funciona sin base de datos ni credenciales.

Para entrar con Google, agregar como URI de redirección autorizada `http://localhost:3000/api/auth/callback/google`.

### Scripts

| Comando              | Qué hace                                                      |
| -------------------- | ------------------------------------------------------------- |
| `bun dev`            | Servidor de desarrollo                                        |
| `bun run build`      | Arma la tarjeta y corre `next build`, sin migraciones         |
| `bun run start`      | Sirve el build de producción                                  |
| `bun run typecheck`  | Genera los tipos de rutas y corre `tsc --noEmit`              |
| `bun run lint`       | ESLint                                                        |
| `bun run format`     | Prettier (`format:check` solo revisa)                         |
| `bun run test`       | Tests con Vitest                                              |
| `bun run card`       | Arma la tarjeta de los asistentes (también corre al instalar) |
| `bun run db:migrate` | Crea y aplica una migración en desarrollo                     |
| `bun run db:studio`  | GUI de la base de datos                                       |

### Variables de entorno

Todas están en [`.env.example`](./.env.example), solo con el nombre y comentarios.

| Variable                                                         | Para qué                                                                                                         | De dónde sale                                                            |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `DATABASE_URL`, `DIRECT_URL`                                     | Postgres (pooled para la app, directa para migraciones)                                                          | Neon → Connect                                                           |
| `BETTER_AUTH_SECRET`                                             | Firma de sesiones                                                                                                | `openssl rand -base64 32`                                                |
| `BETTER_AUTH_URL`                                                | URL pública: auth, canónicas y sitemap                                                                           | `http://localhost:3000` en local                                         |
| `HOYTAMBIEN_GOOGLE_CLIENT_ID`, `HOYTAMBIEN_GOOGLE_CLIENT_SECRET` | Entrada con Google. Llevan el nombre de la app porque el proyecto de Google Cloud es común a las de lesteban.dev | [Google Cloud → Clientes](https://console.cloud.google.com/auth/clients) |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`                          | Recordatorios. Sin ellas, la opción no aparece                                                                   | `bunx web-push generate-vapid-keys`                                      |
| `CRON_SECRET`                                                    | Autenticar `/api/reminders`                                                                                      | `openssl rand -hex 32`                                                   |

## Deploy

- **Producción:** https://habitos.lesteban.dev, en Vercel. Cada push a `main` despliega.
- **Migraciones:** [`scripts/vercel-build.sh`](./scripts/vercel-build.sh) corre `prisma migrate deploy` antes del build, solo en producción.
- **Recordatorios:** `schedules` en [`vercel.json`](./vercel.json) llama a `/api/reminders` cada hora, con `CRON_SECRET`.
- **CI:** [GitHub Actions](.github/workflows/ci.yml) corre formato, lint, tipos y tests en cada PR y en `main`.
- **Cambio de dominio:** actualizar `BETTER_AUTH_URL`, la URI de redirección en Google y las redirecciones de `next.config.ts`, y volver a desplegar. Los asistentes conectados deben conectarse otra vez.

## Servidor MCP

`/mcp` es un servidor MCP remoto y la app es su propio servidor de OAuth (better-auth): cada persona entra con Google, da permiso en `/es/autorizar` y lo quita en `/es/conectar`.

| Tool            | Qué hace                                               |
| --------------- | ------------------------------------------------------ |
| `get_day`       | Hábitos y marcas de un día, avance de la semana, racha |
| `get_history`   | Días marcados entre dos fechas                         |
| `get_year`      | Resumen del año por hábito y por mes                   |
| `mark_habits`   | Marca o desmarca varios hábitos en varios días         |
| `create_habits` | Crea uno o varios, sin repetir nombres                 |
| `update_habit`  | Cambia nombre o frecuencia, pausa o reanuda            |
| `delete_habit`  | Elimina, conservando o borrando las marcas             |

- Las tools están en `lib/mcp.ts`, sobre la misma capa de datos que la app (`lib/store.ts`).
- En Claude, ChatGPT y otros clientes con MCP Apps, las respuestas salen como una tarjeta: la semana, donde se puede marcar, o el gráfico del año. Está en `mcp-app/`, usa los componentes de la app y se arma con `bun run card` (también al instalar y al compilar).
- Los clientes se identifican con Client ID Metadata Documents o con registro dinámico.
- «Hoy» sale de `User.timeZone`, que guarda el navegador al abrir la app o al dar permiso.
- Probar en local: `bunx @modelcontextprotocol/inspector` contra `http://localhost:3000/mcp`.

## Idiomas y tema

- Los dos textos van juntos donde se usan: `t('Hoy', 'Today')`, con `useT()` en componentes de cliente y `tr(lang)` en el resto. No hay archivos de traducción.
- Toda página vive en `/es` o `/en`. `proxy.ts` completa la ruta cuando no trae idioma y corrige la que viene en el otro. Las que cambian de nombre (`/es/conectar`, `/en/connect`) están en `PATHS` (`lib/i18n.ts`).
- El idioma y el tema se comparten con lesteban.dev por cookie, en `.lesteban.dev`: `le_lang` (`es`, `en`) y `le_theme` (`light`, `dark`, `system`). Solo se escriben al usar un selector; `proxy.ts` renueva la del idioma en cada visita, porque Safari borra en siete días las que pone el navegador.
- El idioma elegido manda en `/`, la planilla, la cuenta y la entrada, aunque la ruta traiga el otro. En las páginas públicas, como el blog, manda la ruta. Sin cookie, quien tiene sesión ve el idioma de su cuenta. La app instalada abre en `/`. Ver `lib/preferences.ts`; si cambia algo ahí, debe cambiar también en el portafolio.
- El nombre es «Hoy también» en español y «Today too» en inglés (`siteName`, en `lib/site.ts`).
- Los asistentes responden en `User.lang`, el último idioma en que se abrió la app.

## Blog

Para agregar un artículo:

1. Crear `content/blog/es/<slug>.tsx` y su versión en `content/blog/en/`, con `meta` y el cuerpo. La versión en inglés se adapta a lo que se busca en inglés; no se traduce palabra por palabra.
2. Incluirlos en `POSTS` ([`lib/blog.ts`](./lib/blog.ts)).
3. Agregar el par de rutas en `PATHS` ([`lib/i18n.ts`](./lib/i18n.ts)).

La página, la imagen para compartir, los datos estructurados y el sitemap salen de ahí. Al corregir un artículo, cambiar su `updated`.

## Contribuir

- **Diseño:** [`DESIGN.md`](./DESIGN.md) es la fuente de verdad. Un cambio visual lo actualiza.
- **Asistentes:** toda función nueva de la app debería tener su tool.
- **Textos:** siempre en los dos idiomas. Los comentarios de código, en español.
- **Privacidad:** si cambia lo que se guarda o quién lo procesa, se actualiza `/es/privacidad`.
- **PRs:** siguen [`.github/pull_request_template.md`](.github/pull_request_template.md).
- **Nunca subir secretos** ni archivos `.env` (salvo `.env.example`).
