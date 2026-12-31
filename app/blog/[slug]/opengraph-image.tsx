import { findPost, POSTS } from '@/lib/blog'
import { ogImage, ogSize } from '@/lib/og'

export const size = ogSize
export const contentType = 'image/png'
export const alt = 'Título del artículo sobre fondo de resaltador'

export const generateStaticParams = () =>
  POSTS.map(({ meta }) => ({ slug: meta.slug }))

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return ogImage(findPost(slug)?.meta.title ?? 'Hoy también')
}
