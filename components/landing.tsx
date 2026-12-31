import Link from 'next/link'

import { addDays, makeDay, MONTHS, parts, weekday, type Day } from '@/lib/dates'
import { demoHabits } from '@/lib/demo'
import { yearGraph } from '@/lib/habits'

import { Depth } from './depth'
import { GoogleButton } from './google-button'
import { LandingBar } from './landing-bar'
import { RhythmLab } from './rhythm-lab'
import { SamplePage, SamplePhone } from './sample'
import { ZoomStory } from './zoom-story'

/** El último viernes entre el 19 y el 25: siempre hay mes y semana que mostrar. */
function sampleDay(today: Day): Day {
  let day = today
  while (weekday(day) !== 4 || parts(day).date < 19 || parts(day).date > 25) {
    day = addDays(day, -1)
  }
  return day
}

const FACTS = [
  [
    'Si se te olvidó marcar',
    'Vuelves a ese día y pones la equis. También puedes quitarla.',
  ],
  [
    'Como una app',
    'Agrégala a la pantalla de inicio y se abre sin barra de navegador, directo en tu semana.',
  ],
  ['De noche', 'Sigue el modo claro u oscuro de tu sistema.'],
  [
    'Tus datos',
    'Entras con Google y ves las mismas marcas en todos tus dispositivos.',
  ],
]

const Flood = () => (
  <div aria-hidden="true" className="flood">
    {[0, 1, 2, 3, 4].map((i) => (
      <span key={i} style={{ '--i': i } as React.CSSProperties} />
    ))}
  </div>
)

export function Landing({ today }: { today: Day }) {
  const day = sampleDay(today)
  const sample = demoHabits(day).map((habit) => ({
    ...habit,
    days: habit.days.filter((d) => d !== day),
  }))
  // El último año completo, para que en enero el ejemplo no salga vacío.
  const year = parts(today).year - 1
  const graph = yearGraph(demoHabits(makeDay(year, 11, 31)), year)
  const { month } = parts(day)

  return (
    <div className="overflow-x-clip">
      <LandingBar />
      <main>
        <section
          id="inicio"
          data-has-cta
          className="theme-light relative isolate overflow-hidden"
        >
          <Flood />
          <Depth className="hero mx-auto max-w-[100rem] px-4 pt-8 sm:px-8">
            <h1 className="hero-title">
              Hoy <span className="sheet:inline block">también</span>
            </h1>
            <div className="sheet:mt-10 mt-7 flex flex-wrap items-center justify-between gap-x-16 gap-y-6">
              <p className="max-w-[45rem] text-xl leading-relaxed">
                Una planilla para tus hábitos. Escribes lo que quieres sostener,
                pones una equis cada día que lo haces y ves cómo se llena el
                año.
              </p>
              <div className="flex flex-wrap items-start gap-3">
                <GoogleButton />
                <Link
                  href="/demo"
                  className="btn hover:bg-ink/10 active:bg-ink/15"
                >
                  Probar el demo
                </Link>
              </div>
            </div>
            <div className="desk">
              <div aria-hidden="true" className="page page-3">
                {MONTHS[(month + 10) % 12]}
              </div>
              <div aria-hidden="true" className="page page-2">
                {MONTHS[(month + 11) % 12]}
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
              Se marca con el pulgar
            </h2>
            <dl className="border-ink mt-10 border-t-2">
              {FACTS.map(([term, text]) => (
                <div
                  key={term}
                  className="border-rule-strong grid gap-x-8 gap-y-1 border-b py-5 sm:grid-cols-[11rem_1fr]"
                >
                  <dt className="text-lg font-semibold">{term}</dt>
                  <dd className="text-lg leading-relaxed">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section
          data-has-cta
          className="theme-light bg-highlight text-ink relative overflow-hidden"
        >
          <div className="mx-auto flex max-w-[100rem] flex-col gap-8 px-4 pt-20 pb-10 sm:px-8 sm:pt-28">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
              <p className="text-xl">Con un solo hábito alcanza.</p>
              <GoogleButton />
            </div>
            <h2 className="closing-title">Empieza hoy</h2>
          </div>
        </section>
      </main>
    </div>
  )
}
