import type { Metadata } from 'next'

import { Landing } from '@/components/landing'
import { todayIn } from '@/lib/dates'
import { alternates, asLang } from '@/lib/i18n'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { alternates: alternates('/', asLang((await params).lang)) }
}

// Lista en la CDN: nadie espera a que despierte el servidor. La tarea de cada
// hora la visita para que la fecha no se quede atrás.
export const revalidate = 3600

/** La portada sin sesión. Se ve en /es y /en: allí la pone proxy.ts. */
export default async function Home({ params }: Props) {
  const lang = asLang((await params).lang)
  return <Landing today={todayIn('America/Bogota')} lang={lang} />
}
