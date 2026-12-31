import { asLang, LANGS } from '@/lib/i18n'
import { siteName } from '@/lib/site'

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }))

// Uno por idioma: es el nombre con que queda en la pantalla de inicio.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string }> }
) {
  const lang = asLang((await params).lang)
  const manifest = {
    id: '/',
    lang,
    name: siteName(lang),
    short_name: siteName(lang),
    // Sin idioma: abre en el último que se eligió, no en el de la instalación.
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f4f7f8',
    theme_color: '#f4f7f8',
    icons: [
      { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
      { src: '/apple-icon', type: 'image/png', sizes: '180x180' },
    ],
  }
  return Response.json(manifest, {
    headers: { 'content-type': 'application/manifest+json' },
  })
}
