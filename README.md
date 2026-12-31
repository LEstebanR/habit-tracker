# Hoy también

Una planilla para marcar hábitos cada día y ver la constancia del año.

**[Abrir la app](https://habit-tracker-mu-amber.vercel.app)** · [demo sin cuenta](https://habit-tracker-mu-amber.vercel.app/demo)

- **Hoja del mes** en pantallas grandes y **de la semana** en el celular. Cada casilla se marca y se desmarca, también en días pasados.
- **Gráfico anual** como el de GitHub, para todos los hábitos o para uno.
- **Frecuencia por hábito**: todos los días o de 1 a 6 veces por semana.
- **Rachas** en días seguidos (hábitos diarios) o en semanas con la meta cumplida (los demás). El día o la semana en curso no rompe la racha hasta que termina.
- **[Blog](https://habit-tracker-mu-amber.vercel.app/blog)** con guías y una plantilla de 2027 para imprimir.
- Entrada solo con Google. Modo claro y oscuro según el sistema.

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

| Variable                                   | Para qué                                     |
| ------------------------------------------ | -------------------------------------------- |
| `DATABASE_URL`                             | Conexión de la app (en Neon, la del pooler)  |
| `DIRECT_URL`                               | Conexión directa, la usan las migraciones    |
| `BETTER_AUTH_SECRET`                       | Firma de sesiones: `openssl rand -base64 32` |
| `BETTER_AUTH_URL`                          | URL pública (auth, canónicas y sitemap)      |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Cliente de OAuth de Google                   |

### Credenciales de Google

En [Google Cloud → Credenciales](https://console.cloud.google.com/apis/credentials) crea un **ID de cliente de OAuth** de tipo _aplicación web_ con estas URI de redirección:

```
http://localhost:3000/api/auth/callback/google
https://habit-tracker-mu-amber.vercel.app/api/auth/callback/google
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
content/blog/ un archivo por artículo
lib/          fechas, rachas, auth y Prisma
prisma/       esquema y migraciones
```

Un día es siempre un texto `YYYY-MM-DD` en el calendario de quien usa la app, y se guarda como `DATE`: así una marca hecha de noche no salta al día siguiente. Las rachas se calculan desde las marcas; no se guardan.

El sistema visual está en [DESIGN.md](DESIGN.md).

## Blog y SEO

Para agregar un artículo, crea `content/blog/<slug>.tsx` con `meta` y el cuerpo, e inclúyelo en `POSTS` (`lib/blog.ts`). La página, la imagen para compartir, los datos estructurados y el sitemap salen de ahí. Al corregir uno, cambia su `updated`.

Las URL canónicas usan `BETTER_AUTH_URL`: si cambias de dominio, actualízala y vuelve a desplegar.

## Deploy

Cada push a `main` despliega en Vercel y aplica las migraciones pendientes (`scripts/vercel-build.sh`).
