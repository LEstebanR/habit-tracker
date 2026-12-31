import type { Metadata, Viewport } from 'next'
import {
  Atkinson_Hyperlegible_Next,
  Sofia_Sans_Extra_Condensed,
} from 'next/font/google'

import { SITE_NAME, SITE_URL } from '@/lib/site'

import './globals.css'

const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ['latin'],
  variable: '--font-atkinson',
})

const sofia = Sofia_Sans_Extra_Condensed({
  subsets: ['latin'],
  variable: '--font-sofia',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: 'Hoy también: habit tracker en español',
    template: `%s · ${SITE_NAME}`,
  },
  description:
    'Planilla para el seguimiento de hábitos. Pon una equis cada día que cumples, lleva tus rachas y mira tu constancia en el año.',
  openGraph: { type: 'website', siteName: SITE_NAME, locale: 'es_CO' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f7f8' },
    { media: '(prefers-color-scheme: dark)', color: '#0d1319' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${atkinson.variable} ${sofia.variable}`}>
      <body>{children}</body>
    </html>
  )
}
