import type { MetadataRoute } from 'next'

import { POSTS } from '@/lib/blog'
import { absolute } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const newest = POSTS.map(({ meta }) => meta.updated)
    .sort()
    .at(-1)
  return [
    { url: absolute('/') },
    { url: absolute('/demo') },
    { url: absolute('/conectar') },
    { url: absolute('/blog'), lastModified: newest },
    ...POSTS.map(({ meta }) => ({
      url: absolute(`/blog/${meta.slug}`),
      lastModified: meta.updated,
    })),
  ]
}
