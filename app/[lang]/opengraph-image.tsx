import { asLang } from '@/lib/i18n'
import { ogImage, ogSize } from '@/lib/og'

export const size = ogSize
export const contentType = 'image/png'
export const alt = 'Hoy también'

export default async function Image({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  return ogImage('Hoy también', asLang((await params).lang))
}
