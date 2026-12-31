/**
 * Tema e idioma compartidos con lesteban.dev y sus subdominios. Los nombres y
 * los valores de las cookies son un acuerdo entre repositorios: no cambiarlos
 * aquí sin cambiarlos allá.
 */
export const THEME_COOKIE = 'le_theme' // light | dark | system
export const LANG_COOKIE = 'le_lang' // es | en

const HOME = 'lesteban.dev'
const YEAR = 31536000
const THEME_EVENT = 'le-theme'

/** Las cookies se comparten en todo el dominio, menos en desarrollo. */
const isShared = (host: string) => host === HOME || host.endsWith(`.${HOME}`)

/** Para renovarla desde el servidor: Safari borra en 7 días las del navegador. */
export const cookieOptions = ({ hostname, protocol }: URL) => ({
  path: '/',
  maxAge: YEAR,
  sameSite: 'lax' as const,
  secure: protocol === 'https:',
  domain: isShared(hostname) ? `.${HOME}` : undefined,
})

/** Solo se llama cuando la persona usa un selector. */
export function remember(name: string, value: string) {
  document.cookie = [
    `${name}=${value}`,
    'Path=/',
    `Max-Age=${YEAR}`,
    'SameSite=Lax',
    isShared(location.hostname) && `Domain=.${HOME}`,
    location.protocol === 'https:' && 'Secure',
  ]
    .filter(Boolean)
    .join('; ')
}

/** Va en el <head>: aplica el tema antes de pintar y al volver a la pestaña. */
export const THEME_SCRIPT = `(()=>{const h=document.documentElement,f=()=>{const t=document.cookie.match(/(?:^|; )${THEME_COOKIE}=(light|dark)/)?.[1];if(!t)return delete h.dataset.theme;h.dataset.theme=t;document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.content=t=='dark'?'#0d1319':'#f4f7f8')};f();for(const e of ['visibilitychange','DOMContentLoaded'])document.addEventListener(e,f);addEventListener('${THEME_EVENT}',f)})()`

export function setTheme(theme: 'light' | 'dark') {
  remember(THEME_COOKIE, theme)
  dispatchEvent(new Event(THEME_EVENT))
}

export const isDark = () =>
  (document.documentElement.dataset.theme ??
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) ===
  'dark'

/** Avisa cuando cambia el tema, por el selector o por el sistema. */
export function watchTheme(notify: () => void) {
  const system = matchMedia('(prefers-color-scheme: dark)')
  const observer = new MutationObserver(notify)
  observer.observe(document.documentElement, {
    attributeFilter: ['data-theme'],
  })
  system.addEventListener('change', notify)
  return () => {
    observer.disconnect()
    system.removeEventListener('change', notify)
  }
}
