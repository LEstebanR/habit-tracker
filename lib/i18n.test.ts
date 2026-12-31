import { describe, expect, it } from 'vitest'

import { POSTS } from './blog'
import { LANGS, localize, PATHS, pickLang } from './i18n'

describe('rutas por idioma', () => {
  it('traduce la ruta desde cualquier forma', () => {
    expect(localize('/', 'en')).toBe('/en')
    expect(localize('/es', 'en')).toBe('/en')
    expect(localize('/conectar', 'en')).toBe('/en/connect')
    expect(localize('/en/connect', 'es')).toBe('/es/conectar')
    expect(localize('/en/conectar', 'en')).toBe('/en/connect')
    expect(localize('/es/blog/ejemplos-de-habitos', 'en')).toBe(
      '/en/blog/habits-to-track'
    )
    expect(localize('/estudio', 'es')).toBe('/es/estudio')
  })

  it('cada artículo tiene su par en el otro idioma', () => {
    for (const lang of LANGS) {
      const paths = PATHS.map((p) => p[lang]).filter((p) => p.startsWith('/b'))
      expect(POSTS[lang].map(({ meta }) => `/blog/${meta.slug}`)).toEqual(paths)
    }
  })

  it('manda lo elegido y luego el navegador', () => {
    expect(pickLang('es', 'en-US,en')).toBe('es')
    expect(pickLang('fr', 'fr-FR,es-CO;q=0.8,en;q=0.5')).toBe('es')
    expect(pickLang(undefined, 'de')).toBe('en')
    expect(pickLang(undefined, null)).toBe('en')
  })
})
