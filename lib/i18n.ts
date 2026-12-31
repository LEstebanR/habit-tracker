export const LANGS = ['es', 'en'] as const
export type Lang = (typeof LANGS)[number]

export const isLang = (value: unknown): value is Lang =>
  LANGS.includes(value as Lang)

/** Para `params.lang`, que Next entrega como texto. */
export const asLang = (value: unknown): Lang => (isLang(value) ? value : 'es')

export const LOCALE = { es: 'es_CO', en: 'en_US' }

/** Los dos textos van juntos, donde se usan: `t('Hoy', 'Today')`. */
export const tr =
  (lang: Lang) =>
  <T>(es: T, en: T): T =>
    lang === 'en' ? en : es

/** Lo elegido en un selector y, si no hay, el primer idioma del navegador. */
export const pickLang = (chosen?: string, accept?: string | null): Lang =>
  isLang(chosen)
    ? chosen
    : ((accept ?? '')
        .split(',')
        .map((tag) => tag.trim().slice(0, 2).toLowerCase())
        .find(isLang) ?? 'en')

/** Las rutas que cambian de nombre con el idioma. Las demás son iguales. */
export const PATHS: Record<Lang, string>[] = [
  { es: '/conectar', en: '/connect' },
  { es: '/planilla', en: '/sheet' },
  { es: '/cuenta', en: '/account' },
  { es: '/instalar', en: '/install' },
  { es: '/privacidad', en: '/privacy' },
  {
    es: '/blog/plantilla-de-habitos-para-imprimir',
    en: '/blog/printable-habit-tracker',
  },
  {
    es: '/blog/propositos-de-ano-nuevo',
    en: '/blog/turn-new-years-resolutions-into-habits',
  },
  { es: '/blog/que-es-un-habit-tracker', en: '/blog/what-is-a-habit-tracker' },
  {
    es: '/blog/cuantos-dias-se-tarda-en-formar-un-habito',
    en: '/blog/how-long-does-it-take-to-form-a-habit',
  },
  {
    es: '/blog/que-hacer-si-rompes-una-racha',
    en: '/blog/broke-your-habit-streak',
  },
  { es: '/blog/ejemplos-de-habitos', en: '/blog/habits-to-track' },
]

/** La misma página en `lang`, venga la ruta con idioma, sin él o en el otro. */
export function localize(path: string, lang: Lang) {
  const bare = path.replace(/^\/(es|en)(?=\/|$)/, '') || '/'
  const own = PATHS.find((p) => p.es === bare || p.en === bare)?.[lang] ?? bare
  return `/${lang}${own === '/' ? '' : own}`
}

/** Canónica y hreflang de una página. */
export const alternates = (path: string, lang: Lang) => ({
  canonical: localize(path, lang),
  languages: {
    es: localize(path, 'es'),
    en: localize(path, 'en'),
    'x-default': localize(path, 'en'),
  },
})
