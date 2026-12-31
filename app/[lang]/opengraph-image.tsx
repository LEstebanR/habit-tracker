import { asLang } from '@/lib/i18n'
import { ogImage, ogSize } from '@/lib/og'
import { siteName } from '@/lib/site'

export const size = ogSize
export const contentType = 'image/png'
export const alt = 'Hoy también · Today too'

export default async function Image({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const lang = asLang((await params).lang)
  return ogImage(siteName(lang), lang)
}
