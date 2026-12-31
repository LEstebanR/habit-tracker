import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/json-ld'
import { PostList } from '@/components/post-list'
import { findPost, postDate, POSTS } from '@/lib/blog'
import { absolute, SITE_NAME, SITE_URL } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  POSTS.map(({ meta }) => ({ slug: meta.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = findPost((await params).slug)
  if (!post) return {}
  const { slug, title, description, published, updated } = post.meta
  return {
    title,
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: 'article',
      url: `/blog/${slug}`,
      siteName: SITE_NAME,
      locale: 'es_CO',
      title,
      description,
      publishedTime: published,
      modifiedTime: updated,
    },
  }
}

export default async function Article({ params }: Props) {
  const post = findPost((await params).slug)
  if (!post) notFound()
  const { Body, meta } = post
  const url = absolute(`/blog/${meta.slug}`)
  const publisher = {
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: absolute('/apple-icon'),
  }
  const index = POSTS.indexOf(post)
  const more = [1, 2, 3].map((n) => POSTS[(index + n) % POSTS.length].meta)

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
              inLanguage: 'es',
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
                  item: absolute('/blog'),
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
              <Link href="/blog" className="underline underline-offset-4">
                Blog
              </Link>
              {' · '}
              <time dateTime={meta.updated}>{postDate(meta.updated)}</time>
            </p>
          </div>
        </header>
        <div className="prose">
          <Body />
        </div>
      </article>
      <aside className="mx-auto max-w-[84rem] px-4 pb-20 sm:px-8 print:hidden">
        <h2 className="mb-6 text-5xl leading-none">Sigue leyendo</h2>
        <PostList posts={more} level="h3" />
      </aside>
    </>
  )
}
