import Link from 'next/link'

import {
  addDays,
  makeDay,
  parts,
  startOfWeek,
  weekday,
  type Day,
} from '@/lib/dates'
import { demoHabits } from '@/lib/demo'

import { GoogleButton } from './google-button'
import { InView } from './in-view'
import { Mark } from './mark'
import { SampleSheet } from './sample-sheet'
import { YearGraph } from './year-graph'

/** El último viernes entre el 19 y el 25: siempre hay mes y semana que mostrar. */
function sampleDay(today: Day): Day {
  let day = today
  while (weekday(day) !== 4 || parts(day).date < 19 || parts(day).date > 25) {
    day = addDays(day, -1)
  }
  return day
}

const RHYTHMS = [
  {
    name: 'Leer',
    frequency: 'Todos los días',
    streak: '21 días',
    weeks: ['1111111', '1111111', '1111111'],
  },
  {
    name: 'Entrenar',
    frequency: '3 veces por semana',
    streak: '3 semanas',
    weeks: ['1010100', '0101010', '1100010'],
  },
]

const FACTS = [
  [
    'Si se te olvidó marcar',
    'Vuelves a ese día y pones la equis. También puedes quitarla.',
  ],
  [
    'En el celular',
    'Ves la semana con casillas grandes para el dedo. Agrégala a la pantalla de inicio y abre como una app.',
  ],
  ['De noche', 'Sigue el modo claro u oscuro de tu sistema.'],
  [
    'Tus datos',
    'Entras con tu cuenta de Google. Las marcas se guardan en línea y las ves igual en todos tus dispositivos.',
  ],
]

function Rhythm({ name, frequency, streak, weeks }: (typeof RHYTHMS)[number]) {
  const start = startOfWeek('2026-06-01')
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <h3 className="text-lg font-semibold">{name}</h3>
        <p className="text-ink-soft">{frequency}</p>
      </div>
      <div
        role="img"
        aria-label={`Tres semanas de ejemplo. Racha: ${streak}`}
        className="flex gap-1.5"
      >
        {weeks.map((week, w) => (
          <div key={w} className="min-w-0 flex-1">
            <div className="border-rule-strong bg-sheet grid grid-cols-7 border">
              {[...week].map((on, d) => (
                <span
                  key={d}
                  className={`grid aspect-[1/1.5] place-items-center ${
                    d ? 'border-rule border-l' : ''
                  } ${d > 4 ? 'bg-shade' : ''}`}
                >
                  {on === '1' && (
                    <Mark
                      day={addDays(start, w * 7 + d)}
                      delay={(w * 7 + d) * 55}
                      className="w-[82%] max-w-6"
                    />
                  )}
                </span>
              ))}
            </div>
            <div
              className="grow-line bg-ink mt-1.5 h-1"
              style={{ '--d': `${(w * 7 + 7) * 55}ms` } as React.CSSProperties}
            />
          </div>
        ))}
      </div>
      <p className="mt-2">
        Racha de <strong>{streak}</strong>
      </p>
    </div>
  )
}

export function Landing({ today }: { today: Day }) {
  const day = sampleDay(today)
  const sample = demoHabits(day).map((habit) => ({
    ...habit,
    days: habit.days.filter((d) => d !== day),
  }))
  // El último año completo, para que en enero el ejemplo no salga vacío.
  const year = parts(today).year - 1
  const end = makeDay(year, 11, 31)

  return (
    <div className="mx-auto max-w-[84rem] px-4 pb-10 sm:px-8">
      <main>
        <section className="sheet:grid sheet:grid-cols-[auto_1fr] sheet:items-end sheet:gap-20 pt-10 sm:pt-16">
          <h1 className="text-[clamp(5.5rem,27vw,8rem)] leading-[0.96] tracking-[-0.01em] sm:text-[11rem]">
            <span className="highlighter highlighter-draw text-on-highlight -ml-[0.06em] px-[0.06em] leading-[0.96]">
              Hoy
            </span>
            <br />
            también
          </h1>
          <div className="mt-7 max-w-[34rem]">
            <p className="text-xl leading-relaxed">
              Una planilla para tus hábitos. Escribes lo que quieres sostener,
              pones una equis cada día que lo haces y ves cómo se llena el año.
            </p>
            <div className="mt-6 flex flex-wrap items-start gap-3">
              <GoogleButton />
              <Link href="/demo" className="btn-quiet">
                Abrir el demo
              </Link>
            </div>
          </div>
        </section>

        <section aria-label="Prueba la planilla" className="mt-12 sm:mt-16">
          <SampleSheet habits={sample} today={day} />
        </section>

        <section className="mt-28 sm:mt-40">
          <div className="sheet:flex-row sheet:items-end sheet:justify-between flex flex-col gap-4">
            <h2 className="text-6xl leading-[0.9] sm:text-7xl">
              El año, cuadro por cuadro
            </h2>
            <p className="max-w-[30rem] text-lg leading-relaxed">
              Cada cuadro es un día y su intensidad dice cuántos hábitos
              cumpliste. Míralos todos juntos o de a uno.
            </p>
          </div>
          <InView className="mt-8" lasts={2200}>
            <YearGraph habits={demoHabits(end)} year={year} today={end} />
          </InView>
        </section>

        <section className="sheet:grid-cols-[1fr_1.35fr] mt-28 grid gap-x-20 gap-y-10 sm:mt-40">
          <div>
            <h2 className="text-6xl leading-[0.9] sm:text-7xl">
              No todo se hace a diario
            </h2>
            <p className="mt-5 max-w-[30rem] text-lg leading-relaxed">
              Eliges cuántas veces por semana va cada hábito. Los diarios
              cuentan días seguidos; los demás, semanas con la meta cumplida.
              Así un descanso planeado no te rompe la racha.
            </p>
          </div>
          <InView className="grid gap-10">
            {RHYTHMS.map((rhythm) => (
              <Rhythm key={rhythm.name} {...rhythm} />
            ))}
          </InView>
        </section>

        <dl className="border-ink mt-28 border-t-2 sm:mt-40">
          {FACTS.map(([term, text]) => (
            <div
              key={term}
              className="border-rule-strong grid gap-x-8 gap-y-1 border-b py-5 sm:grid-cols-[1fr_2fr]"
            >
              <dt className="text-lg font-semibold">{term}</dt>
              <dd className="max-w-[38rem] text-lg leading-relaxed">{text}</dd>
            </div>
          ))}
        </dl>

        <section className="mt-24 mb-16 flex flex-wrap items-center justify-between gap-8 sm:mt-32">
          <h2 className="text-7xl leading-[0.9] sm:text-8xl">
            Empieza con uno
          </h2>
          <GoogleButton />
        </section>
      </main>
    </div>
  )
}
