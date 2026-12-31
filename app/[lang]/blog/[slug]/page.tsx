import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/json-ld'
import { PostList } from '@/components/post-list'
import { findPost, POSTS } from '@/lib/blog'
import { fullDay } from '@/lib/dates'
import { alternates, asLang, LOCALE, tr } from '@/lib/i18n'
import { absolute, siteName, SITE_URL } from '@/lib/site'

type Props = { params: Promise<{ lang: string; slug: string }> }

export const generateStaticParams = ({
  params,
}: {
  params: { lang: string }
}) => POSTS[asLang(params.lang)].map(({ meta }) => ({ slug: meta.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: raw, slug } = await params
  const lang = asLang(raw)
  const post = findPost(slug, lang)
  if (!post) return {}
  const { title, description, published, updated } = post.meta
  return {
    title,
    description,
    alternates: alternates(`/blog/${slug}`, lang),
    openGraph: {
      type: 'article',
      url: `/${lang}/blog/${slug}`,
      siteName: siteName(lang),
      locale: LOCALE[lang],
      title,
      description,
      publishedTime: published,
      modifiedTime: updated,
    },
  }
}

export default async function Article({ params }: Props) {
  const { lang: raw, slug } = await params
  const lang = asLang(raw)
  const post = findPost(slug, lang)
  if (!post) notFound()
  const { Body, meta } = post
  const url = absolute(`/${lang}/blog/${slug}`)
  const publisher = {
    '@type': 'Organization',
    name: siteName(lang),
    url: SITE_URL,
    logo: absolute('/apple-icon'),
  }
  const index = POSTS[lang].indexOf(post)
  const more = [1, 2, 3].map(
    (n) => POSTS[lang][(index + n) % POSTS[lang].length].meta
  )

  return (
    <>
      <JsonLd
        data={{
          '@graph': [
            {
              '@type': 'BlogPosting',
              headline: meta.title,
              description: meta.description,
              datePublished: meta.published,
              dateModified: meta.updated,
              inLanguage: lang,
              mainEntityOfPage: url,
              image: `${url}/opengraph-image`,
              author: publisher,
              publisher,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: 'Blog',
                  item: absolute(`/${lang}/blog`),
                },
                { '@type': 'ListItem', position: 2, name: meta.title },
              ],
            },
          ],
        }}
      />
      <article>
        <header className="theme-light bg-highlight print:hidden">
          <div className="mx-auto max-w-[84rem] px-4 pt-10 pb-12 sm:px-8 sm:pt-16 sm:pb-16">
            <h1 className="max-w-[17ch] text-6xl leading-[0.88] tracking-[-0.01em] sm:text-9xl">
              {meta.title}
            </h1>
            <p className="mt-6">
              <Link
                href={`/${lang}/blog`}
                className="underline underline-offset-4"
              >
                Blog
              </Link>
              {' · '}
              <time dateTime={meta.updated}>{fullDay(meta.updated, lang)}</time>
            </p>
          </div>
        </header>
        <div className="prose">
          <Body />
        </div>
      </article>
      <aside className="mx-auto max-w-[84rem] px-4 pb-20 sm:px-8 print:hidden">
        <h2 className="mb-6 text-5xl leading-none">
          {tr(lang)('Sigue leyendo', 'Keep reading')}
        </h2>
        <PostList lang={lang} posts={more} level="h3" />
      </aside>
    </>
  )
}
