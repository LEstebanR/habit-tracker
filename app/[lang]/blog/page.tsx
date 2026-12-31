import type { Metadata } from 'next'

import { PostList } from '@/components/post-list'
import { POSTS } from '@/lib/blog'
import { alternates, asLang, tr } from '@/lib/i18n'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang)
  const t = tr(lang)
  return {
    title: t('Blog sobre hábitos y constancia', 'Blog on habits that last'),
    description: t(
      'Guías cortas para empezar un hábito y sostenerlo: plantilla de 2027 para imprimir, ejemplos, rachas y lo que dicen los estudios.',
      'Short guides to starting a habit and keeping it: a printable 2027 tracker, ideas, streaks and what the studies say.'
    ),
    alternates: alternates('/blog', lang),
  }
}

export default async function Blog({ params }: Props) {
  const lang = asLang((await params).lang)
  const t = tr(lang)
  return (
    <>
      <div className="theme-light bg-highlight">
        <div className="mx-auto max-w-[84rem] px-4 pt-10 pb-12 sm:px-8 sm:pt-16 sm:pb-16">
          <h1 className="max-w-[12ch] text-7xl leading-[0.86] tracking-[-0.01em] sm:text-[10rem]">
            {t('Hábitos que duran', 'Habits that last')}
          </h1>
          <p className="mt-6 max-w-[38rem] text-xl leading-relaxed">
            {t(
              'Guías cortas para empezar un hábito y sostenerlo, con las fuentes a la vista.',
              'Short guides to starting a habit and keeping it, with sources in plain sight.'
            )}
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-[84rem] px-4 py-14 sm:px-8 sm:py-20">
        <PostList lang={lang} posts={POSTS[lang].map((post) => post.meta)} />
      </div>
    </>
  )
}
