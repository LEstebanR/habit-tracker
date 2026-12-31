import Link from 'next/link'

import { makeDay, parts, type Day } from '@/lib/dates'
import { demoHabits } from '@/lib/demo'

import { GoogleButton } from './google-button'
import { YearGraph } from './year-graph'

export function Landing({ today }: { today: Day }) {
  // El último año completo, para que en enero el ejemplo no salga vacío.
  const year = parts(today).year - 1
  const end = makeDay(year, 11, 31)
  return (
    <main className="mx-auto flex min-h-dvh max-w-[84rem] flex-col px-4 pt-14 pb-10 sm:px-8 sm:pt-20">
      <h1 className="max-w-[9em] text-7xl leading-[0.88] tracking-[-0.01em] sm:text-9xl">
        Planilla de{' '}
        <span className="highlighter text-on-highlight px-[0.08em]">
          hábitos
        </span>
      </h1>
      <p className="mt-6 max-w-[34rem] text-lg leading-relaxed">
        Anota lo que quieres sostener, marca una equis el día que lo hagas y
        mira el año completo de un vistazo.
      </p>
      <div className="mt-8 flex flex-wrap items-start gap-3">
        <GoogleButton />
        <Link href="/demo" className="btn-quiet">
          Probar el demo
        </Link>
      </div>
      <div className="mt-auto pt-20">
        <p className="text-ink-soft mb-3 text-sm">Un año de ejemplo</p>
        <YearGraph habits={demoHabits(end)} year={year} today={end} />
      </div>
    </main>
  )
}
