import type { Metadata, Viewport } from 'next'
import {
  Atkinson_Hyperlegible_Next,
  Sofia_Sans_Extra_Condensed,
} from 'next/font/google'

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
  title: 'Hoy también: planilla de hábitos',
  description:
    'Pon una equis cada día que cumples un hábito y mira cómo se llena tu año.',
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
