import type { Metadata } from 'next'

import { PostList } from '@/components/post-list'
import { POSTS } from '@/lib/blog'

export const metadata: Metadata = {
  title: 'Blog sobre hábitos y constancia',
  description:
    'Guías cortas para empezar un hábito y sostenerlo: plantilla de 2027 para imprimir, ejemplos, rachas y lo que dicen los estudios.',
  alternates: { canonical: '/blog' },
}

export default function Blog() {
  return (
    <>
      <div className="theme-light bg-highlight">
        <div className="mx-auto max-w-[84rem] px-4 pt-10 pb-12 sm:px-8 sm:pt-16 sm:pb-16">
          <h1 className="max-w-[12ch] text-7xl leading-[0.86] tracking-[-0.01em] sm:text-[10rem]">
            Hábitos que duran
          </h1>
          <p className="mt-6 max-w-[38rem] text-xl leading-relaxed">
            Guías cortas para empezar un hábito y sostenerlo, con las fuentes a
            la vista.
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-[84rem] px-4 py-14 sm:px-8 sm:py-20">
        <PostList posts={POSTS.map((post) => post.meta)} />
      </div>
    </>
  )
}
