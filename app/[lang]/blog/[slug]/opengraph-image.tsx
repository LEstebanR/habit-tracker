import { findPost, POSTS } from '@/lib/blog'
import { asLang } from '@/lib/i18n'
import { ogImage, ogSize } from '@/lib/og'

export const size = ogSize
export const contentType = 'image/png'
export const alt = 'Hoy también'

export const generateStaticParams = ({
  params,
}: {
  params: { lang: string }
}) => POSTS[asLang(params.lang)].map(({ meta }) => ({ slug: meta.slug }))

export default async function Image({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>
}) {
  const { slug, lang: raw } = await params
  const lang = asLang(raw)
  return ogImage(findPost(slug, lang)?.meta.title ?? 'Hoy también', lang)
}
