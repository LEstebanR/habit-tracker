import Link from 'next/link'

import { localize, tr, type Lang } from '@/lib/i18n'
import { siteName } from '@/lib/site'

import { Brand } from './brand'
import { Preferences } from './preferences'
import { StartLink } from './start-link'
import { WeekRow } from './week-row'

export const SiteHeader = ({ lang }: { lang: Lang }) => (
  <header className="theme-light bg-highlight print:hidden">
    <nav
      aria-label={tr(lang)('Principal', 'Main')}
      className="mx-auto flex h-20 max-w-[84rem] items-center gap-6 px-4 sm:px-8"
    >
      <Link
        href={`/${lang}`}
        className="font-display flex min-h-11 items-center text-3xl leading-none font-bold"
      >
        {siteName(lang)}
      </Link>
      <Link
        href={`/${lang}/blog`}
        className="ml-auto flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
      >
        Blog
      </Link>
      <StartLink />
    </nav>
  </header>
)

export function SiteFooter({ lang }: { lang: Lang }) {
  const t = tr(lang)
  return (
    <footer className="border-rule border-t print:hidden">
      <div className="mx-auto flex max-w-[84rem] flex-wrap items-center gap-x-8 px-4 py-8 sm:px-8">
        <Link
          href={`/${lang}`}
          className="font-display flex min-h-11 w-full items-center text-3xl leading-none font-bold sm:mr-auto sm:w-auto"
        >
          <Brand />
        </Link>
        {[
          ['/blog', 'Blog'],
          ['/conectar', t('Conectar un asistente', 'Connect an assistant')],
          ['/demo', t('Probar el demo', 'Try the demo')],
          ['/privacidad', t('Privacidad', 'Privacy')],
        ].map(([path, text]) => (
          <Link
            key={path}
            href={localize(path, lang)}
            className="flex min-h-11 items-center underline-offset-4 hover:underline"
          >
            {text}
          </Link>
        ))}
        <WeekRow className="order-last mt-6 w-full max-w-56 sm:hidden" />
        <Preferences className="border-rule max-sm:mt-3 max-sm:w-full max-sm:border-t max-sm:pt-3 sm:border-l sm:pl-8" />
      </div>
    </footer>
  )
}
