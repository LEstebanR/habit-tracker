import Link from 'next/link'

import type { PostMeta } from '@/lib/blog'
import type { Lang } from '@/lib/i18n'

/** Artículos como renglones de la planilla. */
export function PostList({
  posts,
  lang,
  level: Heading = 'h2',
}: {
  posts: PostMeta[]
  lang: Lang
  level?: 'h2' | 'h3'
}) {
  return (
    <ul className="border-ink border-y-2">
      {posts.map(({ slug, title, description }) => (
        <li
          key={slug}
          className="border-rule-strong hover:bg-sheet relative grid gap-x-12 gap-y-2 border-b py-6 transition-colors duration-150 last:border-b-0 sm:grid-cols-[1.1fr_1fr] sm:items-baseline sm:px-3"
        >
          <Heading className="font-display text-4xl leading-none font-bold text-balance sm:text-5xl">
            <Link
              href={`/${lang}/blog/${slug}`}
              className="after:absolute after:inset-0"
            >
              {title}
            </Link>
          </Heading>
          <p className="text-lg leading-relaxed">{description}</p>
        </li>
      ))}
    </ul>
  )
}
