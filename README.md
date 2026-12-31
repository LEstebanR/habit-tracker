# Hoy también

Una planilla para marcar hábitos cada día y ver la constancia del año.

**[Abrir la app](https://habitos.lesteban.dev)** · [demo sin cuenta](https://habitos.lesteban.dev/demo)

- **Hoja del mes** en pantallas grandes y **de la semana** en el celular. Cada casilla se marca y se desmarca, también en días pasados.
- **Gráfico anual** como el de GitHub, para todos los hábitos o para uno.
- **Frecuencia por hábito**: a diario, en días fijos (por ejemplo lunes, miércoles y viernes) o de 1 a 6 veces por semana.
- **Rachas** en días (a diario y días fijos; los que no tocan se saltan) o en semanas con la meta cumplida (veces por semana). El día o la semana en curso no rompe la racha hasta que termina.
- **[Blog](https://habitos.lesteban.dev/blog)** con guías y una plantilla de 2027 para imprimir.
- **[Asistentes](https://habitos.lesteban.dev/conectar)**: Claude, ChatGPT y otros la manejan por MCP.
- **Sin cuenta para empezar**: la planilla vive en el navegador (`/es/planilla`) y pasa a la cuenta al entrar con Google.
- **Pausas** que conservan la racha, y orden a gusto.
- **Sin conexión** se abre y se marca; las marcas se envían al volver.
- **Recordatorio** diario opcional, a la hora elegida y solo si falta algo.
- **Datos propios**: se descargan en CSV y la cuenta se elimina desde `/es/cuenta`.
- En español (`/es`) e inglés (`/en`), con modo claro y oscuro.

## Stack

Next.js 16 · React 19 · Tailwind CSS 4 · Prisma 7 · Postgres (Neon) · better-auth · Vitest · Vercel

## Desarrollo

Necesitas [Bun](https://bun.sh) 1.3, Node 22 y una base Postgres.

```bash
bun install
cp .env.example .env   # y completa los valores
bun run db:migrate
bun dev
```

`/demo` funciona sin base de datos ni credenciales.

### Variables de entorno

| Variable                                                         | Para qué                                           |
| ---------------------------------------------------------------- | -------------------------------------------------- |
| `DATABASE_URL`                                                   | Conexión de la app (en Neon, la del pooler)        |
| `DIRECT_URL`                                                     | Conexión directa, la usan las migraciones          |
| `BETTER_AUTH_SECRET`                                             | Firma de sesiones: `openssl rand -base64 32`       |
| `BETTER_AUTH_URL`                                                | URL pública (auth, canónicas y sitemap)            |
| `HOYTAMBIEN_GOOGLE_CLIENT_ID`, `HOYTAMBIEN_GOOGLE_CLIENT_SECRET` | Cliente de OAuth de Google                         |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`                          | Recordatorios: `bunx web-push generate-vapid-keys` |
| `CRON_SECRET`                                                    | Protege `/api/reminders`: `openssl rand -hex 32`   |

### Credenciales de Google

En [Google Cloud → Credenciales](https://console.cloud.google.com/apis/credentials) crea un **ID de cliente de OAuth** de tipo _aplicación web_ con estas URI de redirección:

```
http://localhost:3000/api/auth/callback/google
https://habitos.lesteban.dev/api/auth/callback/google
```

## Comandos

| Comando                              | Qué hace                                |
| ------------------------------------ | --------------------------------------- |
| `bun run test`                       | Tests de fechas, rachas y gráfico       |
| `bun run typecheck` / `bun run lint` | Tipos y lint                            |
| `bun run format`                     | Prettier                                |
| `bun run db:migrate`                 | Crea y aplica migraciones en desarrollo |
| `bun run db:studio`                  | Explora la base de datos                |

## Cómo está organizado

```
app/          páginas, server actions (actions.ts) y ruta de auth
components/   planilla, gráfico anual y formularios
content/blog/ un archivo por artículo e idioma
mcp-app/      tarjeta que ven los asistentes
lib/          fechas, rachas, datos, MCP, auth y Prisma
prisma/       esquema y migraciones
```

Un día es siempre un texto `YYYY-MM-DD` en el calendario de quien usa la app, y se guarda como `DATE`: así una marca hecha de noche no salta al día siguiente. Las rachas se calculan desde las marcas; no se guardan.

El sistema visual está en [DESIGN.md](DESIGN.md).

## Sin conexión y recordatorios

- `components/use-planner.ts` tiene el estado de la planilla en sus tres modos: cuenta, navegador y demo. Las marcas pasan por una cola en `localStorage` (`lib/local.ts`) que se vacía cuando hay conexión.
- `public/sw.js` guarda la planilla para abrirla sin conexión y muestra los avisos. Solo se registra en producción.
- `/api/reminders` corre cada hora (`schedules` en `vercel.json`) y avisa una vez al día a quien le falte algo. Si la hora exacta falla, lo intenta hasta dos horas después.
- Lo que se guarda y quién lo procesa está en `/es/privacidad`: si cambia, se actualiza ahí.

## Idiomas y tema

- Los dos textos van juntos donde se usan: `t('Hoy', 'Today')`, con `useT()` en componentes de cliente y `tr(lang)` en el resto. No hay archivos de traducción.
- Toda página vive en `/es` o `/en`. `proxy.ts` completa la ruta cuando no trae idioma y corrige la que viene en el otro. Las que cambian de nombre (`/es/conectar`, `/en/connect`) están en `PATHS` (`lib/i18n.ts`).
- El idioma y el tema se comparten con lesteban.dev por cookie, en `.lesteban.dev`: `le_lang` (`es`, `en`) y `le_theme` (`light`, `dark`, `system`). Solo se escriben al usar un selector. Ver `lib/preferences.ts`; si cambia algo ahí, debe cambiar también en el portafolio.
- El nombre es «Hoy también» en español y «Today too» en inglés (`siteName`, en `lib/site.ts`).
- Los asistentes responden en `User.lang`, el último idioma en que se abrió la app.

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
| `delete_habit`  | Elimina; sin `confirm` solo dice qué se perdería       |

- Las tools están en `lib/mcp.ts`, sobre la misma capa de datos que la app (`lib/store.ts`). Toda función nueva de la app debería tener la suya.
- En Claude, ChatGPT y otros clientes con MCP Apps, las respuestas salen como una tarjeta: la semana, donde se puede marcar, o el gráfico del año. Está en `mcp-app/`, usa los componentes de la app y se arma con `bun run card` (también al instalar y al compilar).
- Los clientes se identifican con Client ID Metadata Documents o con registro dinámico.
- «Hoy» sale de `User.timeZone`, que guarda el navegador al abrir la app o al dar permiso.
- Probar en local: `bunx @modelcontextprotocol/inspector` contra `http://localhost:3000/mcp`.
- Al cambiar de dominio, los asistentes conectados deben conectarse otra vez.

## Blog y SEO

Para agregar un artículo, crea `content/blog/es/<slug>.tsx` y su versión en `content/blog/en/`, con `meta` y el cuerpo. Inclúyelos en `POSTS` (`lib/blog.ts`) y pon el par de rutas en `PATHS` (`lib/i18n.ts`). La versión en inglés se adapta a lo que se busca en inglés, no se traduce palabra por palabra. La página, la imagen para compartir, los datos estructurados y el sitemap salen de ahí. Al corregir uno, cambia su `updated`.

Las URL canónicas usan `BETTER_AUTH_URL`: si cambias de dominio, actualízala, ajusta las redirecciones de `next.config.ts` y vuelve a desplegar. `habits.lesteban.dev` y la dirección de `vercel.app` redirigen a la principal.

## Deploy

Cada push a `main` despliega en Vercel y aplica las migraciones pendientes (`scripts/vercel-build.sh`).
