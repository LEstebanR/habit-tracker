'use client'

import Link from 'next/link'

import { useLang, useT } from '@/components/lang'
import { PublicLink } from '@/components/public-link'
import { WeekRow } from '@/components/week-row'

export default function NotFound() {
  const lang = useLang()
  const t = useT()
  return (
    <main className="mx-auto max-w-[84rem] px-4 py-24 sm:px-8">
      <WeekRow className="mb-10 w-full max-w-md" />
      <h1 className="text-7xl leading-[0.86] sm:text-9xl">
        {t('Esta casilla quedó vacía', 'This box is empty')}
      </h1>
      <p className="mt-5 text-xl">
        {t(
          'La página que buscas no existe o cambió de lugar.',
          'The page you’re looking for doesn’t exist or has moved.'
        )}
      </p>
      <p className="mt-8 flex flex-wrap gap-3">
        <Link href={`/${lang}`} className="btn-primary">
          {t('Ir al inicio', 'Go home')}
        </Link>
        <PublicLink href={`/${lang}/blog`} className="btn-quiet">
          {t('Ver el blog', 'Read the blog')}
        </PublicLink>
      </p>
    </main>
  )
}
