import { tr, type Lang } from './i18n'

/** El nombre sí se traduce. Los identificadores (`hoy-tambien`) no cambian. */
export const siteName = (lang: Lang) => tr(lang)('Hoy también', 'Today too')

/** La misma URL pública que usa la autenticación: al cambiar de dominio se cambia una vez. */
export const SITE_URL = (
  process.env.BETTER_AUTH_URL ?? 'http://localhost:3000'
).replace(/\/$/, '')

export const absolute = (path: string) => new URL(path, SITE_URL).toString()

/** Dirección que se pega en Claude, ChatGPT y demás. */
export const MCP_URL = absolute('/mcp')
