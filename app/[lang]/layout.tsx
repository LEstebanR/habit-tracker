import type { Metadata, Viewport } from 'next'
import {
  Atkinson_Hyperlegible_Next,
  Sofia_Sans_Extra_Condensed,
} from 'next/font/google'

import { InlineScript } from '@/components/inline-script'
import { LangProvider } from '@/components/lang'
import { asLang, LANGS, LOCALE, tr } from '@/lib/i18n'
import { THEME_SCRIPT } from '@/lib/preferences'
import { siteName, SITE_URL } from '@/lib/site'

import '../globals.css'

const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ['latin'],
  variable: '--font-atkinson',
})

const sofia = Sofia_Sans_Extra_Condensed({
  subsets: ['latin'],
  variable: '--font-sofia',
})

type Params = { params: Promise<{ lang: string }> }

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }))

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = asLang((await params).lang)
  const t = tr(lang)
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: siteName(lang),
    manifest: `/${lang}/manifest.webmanifest`,
    title: {
      default: t(
        'Hoy también: habit tracker en español',
        'Today too: a simple habit tracker'
      ),
      template: `%s · ${siteName(lang)}`,
    },
    description: t(
      'Habit tracker gratis para el seguimiento de hábitos: pon una equis cada día que cumples, lleva tus rachas y mira cómo se llena tu año.',
      'A free habit tracker that works like a paper sheet. Put an X on every day you do it, keep your streaks and watch your year fill in.'
    ),
    openGraph: {
      type: 'website',
      siteName: siteName(lang),
      locale: LOCALE[lang],
    },
    twitter: { card: 'summary_large_image' },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f7f8' },
    { media: '(prefers-color-scheme: dark)', color: '#0d1319' },
  ],
}

export default async function RootLayout({
  children,
  params,
}: Params & { children: React.ReactNode }) {
  const lang = asLang((await params).lang)
  return (
    <html
      lang={lang}
      className={`${atkinson.variable} ${sofia.variable}`}
      // El tema se pone antes de que React llegue.
      suppressHydrationWarning
    >
      <head>
        <InlineScript html={THEME_SCRIPT} />
      </head>
      <body className="min-h-dvh">
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  )
}
