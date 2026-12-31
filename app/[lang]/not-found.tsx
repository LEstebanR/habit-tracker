'use client'

import Link from 'next/link'

import { useLang, useT } from '@/components/lang'

export default function NotFound() {
  const lang = useLang()
  const t = useT()
  return (
    <main className="mx-auto max-w-[84rem] px-4 py-24 sm:px-8">
      <h1 className="text-7xl leading-[0.86] sm:text-9xl">
        {t('Esta página no existe', 'This page doesn’t exist')}
      </h1>
      <p className="mt-8 flex flex-wrap gap-3">
        <Link href={`/${lang}`} className="btn-primary">
          {t('Ir al inicio', 'Go home')}
        </Link>
        <Link href={`/${lang}/blog`} className="btn-quiet">
          {t('Ver el blog', 'Read the blog')}
        </Link>
      </p>
    </main>
  )
}
