import type { Metadata, Viewport } from 'next'
import {
  Atkinson_Hyperlegible_Next,
  Sofia_Sans_Extra_Condensed,
} from 'next/font/google'

import { LangProvider } from '@/components/lang'
import { asLang, LANGS, LOCALE, tr } from '@/lib/i18n'
import { THEME_SCRIPT } from '@/lib/preferences'
import { SITE_NAME, SITE_URL } from '@/lib/site'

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
    applicationName: SITE_NAME,
    title: {
      default: t(
        'Hoy también: habit tracker en español',
        'Hoy también: a simple habit tracker'
      ),
      template: `%s · ${SITE_NAME}`,
    },
    description: t(
      'Planilla para el seguimiento de hábitos. Pon una equis cada día que cumples, lleva tus rachas y mira tu constancia en el año.',
      'A habit tracker that works like a paper sheet. Put an X on every day you do it, keep your streaks and see your whole year.'
    ),
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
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
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  )
}
