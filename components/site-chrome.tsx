import Link from 'next/link'

import { localize, tr, type Lang } from '@/lib/i18n'
import { siteName } from '@/lib/site'

import { Brand } from './brand'
import { LangSwitch, ThemeSwitch } from './preferences'
import { PublicLink } from './public-link'
import { StartLink } from './start-link'
import { WeekRow } from './week-row'

/** Quién la hace. */
export const MadeBy = ({ lang }: { lang: Lang }) => (
  <a
    href={`https://www.lesteban.dev/${lang}`}
    className="flex min-h-11 items-center underline-offset-4 hover:underline"
  >
    {tr(lang)('Hecho con ❤️ por LEsteban', 'Made with ❤️ by LEsteban')}
  </a>
)

type Chrome = {
  lang: Lang
  /** Con sesión no se ofrecen el blog ni el demo. */
  signedIn?: boolean
}

export const SiteHeader = ({ lang, signedIn }: Chrome) => (
  <header className="theme-light bg-highlight print:hidden">
    <nav
      aria-label={tr(lang)('Principal', 'Main')}
      className="mx-auto flex h-20 max-w-[84rem] items-center gap-2 px-4 sm:gap-4 sm:px-8"
    >
      <Link
        href={`/${lang}`}
        className="font-display mr-auto flex min-h-11 items-center text-3xl leading-none font-bold"
      >
        {siteName(lang)}
      </Link>
      {!signedIn && (
        <PublicLink
          href={`/${lang}/blog`}
          className="flex min-h-11 items-center font-semibold underline-offset-4 hover:underline max-sm:hidden"
        >
          Blog
        </PublicLink>
      )}
      <ThemeSwitch />
      <StartLink />
    </nav>
  </header>
)

export function SiteFooter({ lang, signedIn }: Chrome) {
  const t = tr(lang)
  const item = 'flex min-h-11 items-center underline-offset-4 hover:underline'
  return (
    <footer className="border-rule sticky top-[100vh] border-t print:hidden">
      <div className="mx-auto flex max-w-[84rem] flex-wrap items-center gap-x-8 px-4 py-8 sm:px-8">
        <Link
          href={`/${lang}`}
          className="font-display flex min-h-11 w-full items-center text-3xl leading-none font-bold sm:mr-auto sm:w-auto"
        >
          <Brand />
        </Link>
        {!signedIn && (
          <>
            <PublicLink href={`/${lang}/blog`} className={item}>
              Blog
            </PublicLink>
            <PublicLink href={`/${lang}/demo`} className={item}>
              {t('Probar el demo', 'Try the demo')}
            </PublicLink>
          </>
        )}
        {[
          ['/conectar', t('Conectar un asistente', 'Connect an assistant')],
          ['/instalar', t('En tu celular', 'On your phone')],
          ['/privacidad', t('Privacidad', 'Privacy')],
        ].map(([path, text]) => (
          <Link key={path} href={localize(path, lang)} className={item}>
            {text}
          </Link>
        ))}
        <div className="order-last mt-6 basis-full sm:hidden">
          <WeekRow className="w-full max-w-56" />
        </div>
        <MadeBy lang={lang} />
        <LangSwitch />
      </div>
    </footer>
  )
}
