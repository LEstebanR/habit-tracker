import type { MetadataRoute } from 'next'

import { POSTS } from '@/lib/blog'
import { LANGS, localize } from '@/lib/i18n'
import { absolute } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return LANGS.flatMap((lang) => {
    const page = (path: string, lastModified?: string) => ({
      url: absolute(localize(path, lang)),
      lastModified,
      alternates: {
        languages: {
          es: absolute(localize(path, 'es')),
          en: absolute(localize(path, 'en')),
        },
      },
    })
    const newest = POSTS[lang]
      .map(({ meta }) => meta.updated)
      .sort()
      .at(-1)
    return [
      page('/'),
      page('/demo'),
      page('/conectar'),
      page('/instalar'),
      page('/privacidad'),
      page('/blog', newest),
      ...POSTS[lang].map(({ meta }) =>
        page(`/blog/${meta.slug}`, meta.updated)
      ),
    ]
  })
}
