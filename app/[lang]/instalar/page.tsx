import type { Metadata } from 'next'

import { SiteFooter, SiteHeader } from '@/components/site-chrome'
import { alternates, asLang, tr, type Lang } from '@/lib/i18n'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang)
  const t = tr(lang)
  return {
    title: t('Tenla en tu celular', 'Get it on your phone'),
    description: t(
      'Cómo agregar la planilla de hábitos a la pantalla de inicio en iPhone y Android.',
      'How to add the habit sheet to your home screen on iPhone and Android.'
    ),
    alternates: alternates('/instalar', lang),
  }
}

const phones = (lang: Lang): [string, string, string[]][] => {
  const t = tr(lang)
  return [
    [
      'iPhone',
      t('Con Safari', 'With Safari'),
      [
        t('Abre esta página en Safari.', 'Open this page in Safari.'),
        t(
          'Toca Compartir, el cuadro con una flecha hacia arriba. Si no lo ves, está en el botón de los tres puntos.',
          'Tap Share, the square with an arrow pointing up. If you don’t see it, it’s under the three-dot button.'
        ),
        t(
          'Baja y elige «Agregar a inicio». Puede estar dentro de «Ver más».',
          'Scroll down and choose “Add to Home Screen”. It may be under “View More”.'
        ),
        t(
          'Si aparece «Abrir como app web», déjalo activado. Toca «Agregar».',
          'If you see “Open as Web App”, leave it on. Tap “Add”.'
        ),
      ],
    ],
    [
      'Android',
      t('Con Chrome', 'With Chrome'),
      [
        t('Abre esta página en Chrome.', 'Open this page in Chrome.'),
        t(
          'Toca los tres puntos de arriba a la derecha.',
          'Tap the three dots at the top right.'
        ),
        t(
          'Elige «Agregar a la pantalla principal» y luego «Instalar».',
          'Choose “Add to Home screen”, then “Install”.'
        ),
      ],
    ],
  ]
}

export default async function Install({ params }: Props) {
  const lang = asLang((await params).lang)
  const t = tr(lang)
  return (
    <>
      <SiteHeader lang={lang} />
      <main className="mx-auto max-w-[84rem] px-4 pt-10 pb-20 sm:px-8 sm:pt-16">
        <h1 className="max-w-[12ch] text-7xl leading-[0.86] tracking-[-0.01em] sm:text-9xl">
          {t('Tenla en tu celular', 'Get it on your phone')}
        </h1>
        <p className="mt-5 max-w-[38rem] text-xl leading-relaxed">
          {t(
            'Agrégala a la pantalla de inicio y ábrela como cualquier otra app. No hay que descargar nada de una tienda.',
            'Add it to your home screen and open it like any other app. No app store needed.'
          )}
        </p>
        <div className="border-ink mt-10 border-y-2">
          {phones(lang).map(([phone, browser, steps]) => (
            <section
              key={phone}
              className="border-rule-strong grid gap-x-12 gap-y-5 border-b py-8 last:border-b-0 md:grid-cols-[18rem_1fr]"
            >
              <div>
                <h2 className="text-5xl leading-none">{phone}</h2>
                <p className="text-ink-soft mt-1 text-lg">{browser}</p>
              </div>
              <ol className="max-w-[42rem] space-y-4 text-lg leading-relaxed">
                {steps.map((step, i) => (
                  <li key={step} className="flex gap-4">
                    <span
                      aria-hidden="true"
                      className="font-display bg-highlight text-on-highlight grid size-9 shrink-0 place-items-center text-2xl leading-none font-bold"
                    >
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
        <p className="mt-6 max-w-[42rem] text-lg leading-relaxed">
          {t(
            'Al abrirla desde el ícono, entra con Google para ver tu planilla. Si venías marcando sin cuenta, entra primero en el navegador: en iPhone la app no ve lo que guardaste ahí.',
            'When you open it from the icon, sign in with Google to see your sheet. If you’ve been marking without an account, sign in on the browser first: on iPhone the app can’t see what you saved there.'
          )}
        </p>
      </main>
      <SiteFooter lang={lang} />
    </>
  )
}
