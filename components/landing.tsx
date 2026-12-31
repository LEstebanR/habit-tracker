import Link from 'next/link'

import { POSTS } from '@/lib/blog'
import { addDays, makeDay, MONTHS, parts, weekday, type Day } from '@/lib/dates'
import { demoHabits } from '@/lib/demo'
import { yearGraph } from '@/lib/habits'
import { localize, tr, type Lang } from '@/lib/i18n'
import { absolute, siteName } from '@/lib/site'

import { Depth } from './depth'
import { GoogleButton } from './google-button'
import { JsonLd } from './json-ld'
import { LandingBar } from './landing-bar'
import { PostList } from './post-list'
import { LangSwitch, ThemeSwitch } from './preferences'
import { RhythmLab } from './rhythm-lab'
import { SamplePage, SamplePhone } from './sample'
import { ResumeSheet } from './resume-sheet'
import { SiteFooter } from './site-chrome'
import { StartLink } from './start-link'
import { ZoomStory } from './zoom-story'

/** El último viernes entre el 19 y el 25: siempre hay mes y semana que mostrar. */
function sampleDay(today: Day): Day {
  let day = today
  while (weekday(day) !== 4 || parts(day).date < 19 || parts(day).date > 25) {
    day = addDays(day, -1)
  }
  return day
}

const facts = (lang: Lang): [string, string][] => {
  const t = tr(lang)
  return [
    [
      t('¿Se te olvidó marcar?', 'Forgot to mark?'),
      t(
        'Vuelve a ese día y pon la equis.',
        'Go back to that day and put the X.'
      ),
    ],
    [
      t('Como una app', 'Like an app'),
      t(
        'Agrégala a la pantalla de inicio y se abre directo en tu semana.',
        'Add it to your home screen and it opens straight to your week.'
      ),
    ],
    [
      t('En todas partes', 'Everywhere'),
      t(
        'Empiezas sin cuenta. Si entras con Google, ves las mismas marcas en el celular y en el computador.',
        'Start without an account. Sign in with Google to see the same marks on your phone and computer.'
      ),
    ],
    [
      t('Te lo recuerda', 'It reminds you'),
      t(
        'Un aviso al día, a la hora que elijas y solo si te falta algo.',
        'One reminder a day, at the time you choose and only if something is left.'
      ),
    ],
    [
      t('Desde tu asistente', 'From your assistant'),
      t(
        'Le dices a Claude o a ChatGPT «hoy leí» y la equis aparece aquí.',
        'Tell Claude or ChatGPT “I read today” and the X shows up here.'
      ),
    ],
  ]
}

const Flood = () => (
  <div aria-hidden="true" className="flood">
    {[0, 1, 2, 3, 4].map((i) => (
      <span key={i} style={{ '--i': i } as React.CSSProperties} />
    ))}
  </div>
)

export function Landing({ today, lang }: { today: Day; lang: Lang }) {
  const t = tr(lang)
  const day = sampleDay(today)
  const sample = demoHabits(day, lang).map((habit) => ({
    ...habit,
    days: habit.days.filter((d) => d !== day),
  }))
  // El último año completo, para que en enero el ejemplo no salga vacío.
  const year = parts(today).year - 1
  const graph = yearGraph(demoHabits(makeDay(year, 11, 31), lang), year)
  const { month } = parts(day)

  return (
    <div className="overflow-x-clip">
      <JsonLd
        data={{
          '@graph': [
            {
              '@type': 'WebSite',
              name: siteName(lang),
              url: absolute(`/${lang}`),
              inLanguage: lang,
            },
            {
              '@type': 'WebApplication',
              name: siteName(lang),
              url: absolute(`/${lang}`),
              description: t(
                'Planilla para el seguimiento de hábitos, con rachas y gráfico anual.',
                'A habit tracker that works like a paper sheet, with streaks and a year graph.'
              ),
              applicationCategory: 'LifestyleApplication',
              operatingSystem: 'Web',
              inLanguage: lang,
              offers: { '@type': 'Offer', price: 0, priceCurrency: 'COP' },
            },
          ],
        }}
      />
      <ResumeSheet />
      <LandingBar />
      <main>
        <section
          id="inicio"
          data-has-cta
          className="relative isolate overflow-hidden"
        >
          <Flood />
          <Depth className="hero mx-auto max-w-[100rem] px-4 pt-3 sm:px-8">
            {/* Por encima del título: su caja sube más que las letras. */}
            <div className="relative z-10 mb-2 flex items-center justify-end gap-x-6 font-semibold">
              <LangSwitch />
              <ThemeSwitch className="-mx-3" />
              <GoogleButton quiet label={t('Entrar', 'Sign in')} />
            </div>
            <h1 className="hero-title">
              {t('Hoy', 'Today')}{' '}
              <span className="sheet:inline block">{t('también', 'too')}</span>
            </h1>
            <div className="sheet:mt-10 mt-7 flex flex-wrap items-center justify-between gap-x-16 gap-y-6">
              <p className="max-w-[45rem] text-xl leading-relaxed">
                {t(
                  'Lleva tus hábitos como en papel: una equis por cada día que cumples. Mira cómo se llena tu año.',
                  'Track your habits like you would on paper: one X for every day you do them. Watch your year fill in.'
                )}
              </p>
              <div className="flex flex-wrap items-start gap-3">
                <StartLink />
                <Link href={`/${lang}/demo`} className="btn-line">
                  {t('Probar el demo', 'Try the demo')}
                </Link>
              </div>
            </div>
            <div className="desk">
              <div aria-hidden="true" className="page page-3">
                {MONTHS[lang][(month + 10) % 12]}
              </div>
              <div aria-hidden="true" className="page page-2">
                {MONTHS[lang][(month + 11) % 12]}
              </div>
              <div className="page-1">
                <SamplePage habits={sample} today={day} />
              </div>
            </div>
          </Depth>
        </section>

        <ZoomStory days={graph} />

        <section className="theme-ink bg-band text-ink">
          <div className="mx-auto max-w-[84rem] px-4 py-24 sm:px-8 sm:py-36">
            <RhythmLab />
          </div>
        </section>

        <section className="sheet:grid-cols-[1fr_1.2fr] mx-auto grid max-w-[84rem] items-center gap-x-24 gap-y-16 px-4 py-24 sm:px-8 sm:py-36">
          <Depth className="phone-stage">
            <SamplePhone habits={sample} today={day} />
          </Depth>
          <div>
            <h2 className="text-7xl leading-[0.86] tracking-[-0.01em] sm:text-9xl">
              {t('Se marca con el pulgar', 'All it takes is a thumb')}
            </h2>
            <dl className="border-ink mt-10 border-t-2">
              {facts(lang).map(([term, text]) => (
                <div
                  key={term}
                  className="border-rule-strong grid gap-x-8 gap-y-1 border-b py-5 sm:grid-cols-[11rem_1fr]"
                >
                  <dt className="text-lg font-semibold">{term}</dt>
                  <dd className="text-lg leading-relaxed">{text}</dd>
                </div>
              ))}
            </dl>
            <Link
              href={localize('/conectar', lang)}
              className="mt-5 inline-flex min-h-11 items-center text-lg font-semibold underline underline-offset-4"
            >
              {t('Conectar un asistente', 'Connect an assistant')}
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-[84rem] px-4 pb-24 sm:px-8 sm:pb-36">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <h2 className="text-6xl leading-[0.88] sm:text-8xl">
              {t('Para empezar bien', 'A good start')}
            </h2>
            <Link
              href={`/${lang}/blog`}
              className="flex min-h-11 items-center text-lg font-semibold underline underline-offset-4"
            >
              {t('Ver el blog', 'Read the blog')}
            </Link>
          </div>
          <PostList
            lang={lang}
            posts={POSTS[lang].slice(0, 4).map((post) => post.meta)}
            level="h3"
          />
        </section>

        <section
          data-has-cta
          className="theme-light bg-highlight text-ink relative overflow-hidden"
        >
          <div className="mx-auto flex max-w-[100rem] flex-col gap-8 px-4 pt-20 pb-10 sm:px-8 sm:pt-28">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
              <p className="text-xl">
                {t('Con un solo hábito alcanza.', 'One habit is enough.')}
              </p>
              <StartLink />
            </div>
            <h2 className="closing-title">{t('Empieza hoy', 'Start today')}</h2>
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </div>
  )
}
