import {
  applyDocumentTheme,
  type App,
  type McpUiHostContext,
  useApp,
} from '@modelcontextprotocol/ext-apps/react-with-deps'
import { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'

import { Brand } from '@/components/brand'
import { LangProvider, useLang, useT } from '@/components/lang'
import { WeekSheet } from '@/components/sheets'
import { YearGraph } from '@/components/year-graph'
import { CARD_KEY, type Card } from '@/lib/card'
import { longDay, MONTHS, parts, startOfWeek, type Day } from '@/lib/dates'
import {
  bestStreak,
  currentStreak,
  dayCount,
  streakLabel,
  withMark,
  type Habit,
} from '@/lib/habits'
import { asLang, tr } from '@/lib/i18n'

type Result = { isError?: boolean; _meta?: Record<string, unknown> }

const readCard = (result: Result) =>
  result._meta?.[CARD_KEY] as Card | undefined

function paint(context?: Partial<McpUiHostContext>) {
  if (context?.theme) applyDocumentTheme(context.theme)
  const inset = context?.safeAreaInsets
  if (inset) {
    document.body.style.padding = `${inset.top}px ${inset.right}px ${inset.bottom}px ${inset.left}px`
  }
}

function useCard() {
  const [card, setCard] = useState<Card | null>(null)
  const [failed, setFailed] = useState(false)

  const { app, error } = useApp({
    appInfo: { name: 'hoy-tambien', version: '1.0.0' },
    capabilities: {},
    onAppCreated: (created) => {
      created.onhostcontextchanged = paint
      created.ontoolresult = async (result) => {
        if (result.isError) return setFailed(true)
        // Hay clientes que no entregan `_meta`: la tarjeta pide sus datos.
        const next =
          readCard(result) ??
          (await created
            .callServerTool({ name: 'load_card', arguments: {} })
            .then(readCard)
            .catch(() => undefined))
        if (next) setCard(next)
        else setFailed(true)
      }
    },
  })
  useEffect(() => paint(app?.getHostContext()), [app])
  return { app, card, setCard, failed: failed || Boolean(error) }
}

function Week({
  app,
  card,
  setCard,
}: {
  app: App
  card: Card
  setCard: React.Dispatch<React.SetStateAction<Card | null>>
}) {
  const { habits, today, day } = card
  const lang = useLang()
  const t = useT()
  const [fresh, setFresh] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const marks = useMemo(
    () => new Map(habits.map((h) => [h.id, new Set(h.days)])),
    [habits]
  )
  const count = dayCount(habits, today)
  const { month, year } = parts(day)

  const apply = (id: string, on: Day, done: boolean) =>
    setCard(
      (old) =>
        old && {
          ...old,
          habits: old.habits.map((h) =>
            h.id === id ? withMark(h, on, done) : h
          ),
        }
    )

  async function toggle(habit: Habit, on: Day) {
    const done = !marks.get(habit.id)!.has(on)
    apply(habit.id, on, done)
    setFresh(done ? habit.id + on : null)
    try {
      const result = await app.callServerTool({
        name: 'mark_habits',
        arguments: { habits: [habit.id], days: [on], done },
      })
      if (result.isError) throw new Error()
      setProblem(null)
    } catch {
      apply(habit.id, on, !done)
      setProblem(
        t(
          `No se guardó la marca de «${habit.name}». Inténtalo otra vez.`,
          `The mark for “${habit.name}” wasn’t saved. Try again.`
        )
      )
      return
    }
    // Para que el asistente sepa lo que la persona cambió en la tarjeta.
    await app
      .updateModelContext({
        content: [
          {
            type: 'text',
            text: t(
              `La persona ${done ? 'marcó' : 'desmarcó'} «${habit.name}» el ${longDay(on, lang)} (${on}) desde la tarjeta.`,
              `The person ${done ? 'marked' : 'unmarked'} “${habit.name}” on ${longDay(on, lang)} (${on}) from the card.`
            ),
          },
        ],
      })
      .catch(() => {})
  }

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 px-3 pb-3">
        <h1 className="text-5xl leading-[0.85] first-letter:uppercase">
          {MONTHS[lang][month]}{' '}
          <span className="text-ink-soft font-normal">{year}</span>
        </h1>
        {!card.more && (
          <p>
            {t('Hoy', 'Today')}{' '}
            <span className="bg-highlight text-on-highlight px-1.5 py-0.5 font-semibold tabular-nums">
              {count.total
                ? t(
                    `${count.done} de ${count.total}`,
                    `${count.done} of ${count.total}`
                  )
                : t('no toca ninguno', 'nothing due')}
            </span>
          </p>
        )}
      </header>
      {problem && (
        <p role="alert" className="text-error px-3 pb-2">
          {problem}
        </p>
      )}
      <WeekSheet
        habits={habits}
        marks={marks}
        today={today}
        fresh={fresh}
        onToggle={toggle}
        start={startOfWeek(day)}
      />
    </>
  )
}

function Year({ card: { habits, today, day } }: { card: Card }) {
  const { year } = parts(day)
  const lang = useLang()
  const t = useT()
  return (
    <div className="px-3">
      <h1 className="pb-4 text-5xl leading-[0.85]">
        {habits.length === 1 ? habits[0].name : t('Constancia', 'Your year')}{' '}
        <span className="text-ink-soft font-normal">{year}</span>
      </h1>
      <YearGraph habits={habits} year={year} today={today} />
      <table className="border-ink mt-4 w-full border-collapse border-y-2 text-left">
        <thead className="text-sm">
          <tr className="border-rule-strong border-b">
            <th scope="col" className="py-1.5 font-normal">
              {t('Hábito', 'Habit')}
            </th>
            <th scope="col" className="py-1.5 pl-3 text-right font-normal">
              {t('Días', 'Days')}
            </th>
            <th scope="col" className="py-1.5 pl-3 text-right font-normal">
              {t('Racha', 'Streak')}
            </th>
            <th
              scope="col"
              className="hidden py-1.5 pl-3 text-right font-normal sm:table-cell"
            >
              {t('Mejor', 'Best')}
            </th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {habits.map((habit) => (
            <tr key={habit.id} className="border-rule border-b last:border-b-0">
              <th scope="row" className="py-2 font-semibold">
                {habit.name}
              </th>
              <td className="py-2 pl-3 text-right">
                {habit.days.filter((d) => d.startsWith(`${year}-`)).length}
              </td>
              <td className="py-2 pl-3 text-right whitespace-nowrap">
                {streakLabel(currentStreak(habit, today), habit, lang)}
              </td>
              <td className="hidden py-2 pl-3 text-right whitespace-nowrap sm:table-cell">
                {streakLabel(bestStreak(habit), habit, lang)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Root() {
  const { app, card, setCard, failed } = useCard()
  // Antes de tener datos solo se conoce el idioma del cliente.
  const lang = card?.lang ?? asLang(navigator.language.slice(0, 2))
  const t = tr(lang)
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  if (failed) {
    return (
      <p className="p-4">
        {t(
          'No se pudo mostrar la planilla. La respuesta está en el texto.',
          'The sheet couldn’t be shown. The answer is in the text.'
        )}
      </p>
    )
  }
  if (!app || !card) {
    return (
      <div
        aria-busy="true"
        aria-label={t('Cargando la planilla', 'Loading the sheet')}
        className="py-4"
      >
        <div className="bg-rule mx-3 mb-3 h-10 w-44" />
        <div className="border-ink bg-sheet h-64 border-y-2" />
      </div>
    )
  }
  return (
    <LangProvider lang={lang}>
      <div className="bg-paper py-4">
        {card.habits.length === 0 ? (
          <p className="border-ink bg-sheet border-y-2 px-3 py-8 text-lg">
            {t(
              'La planilla está vacía. Dile a tu asistente qué hábito quieres llevar.',
              'The sheet is empty. Tell your assistant which habit you want to track.'
            )}
          </p>
        ) : card.kind === 'week' ? (
          <Week app={app} card={card} setCard={setCard} />
        ) : (
          <Year card={card} />
        )}
        <footer className="mt-2 flex items-center justify-between gap-4 px-3">
          <span className="font-display text-2xl leading-none font-bold">
            <Brand />
          </span>
          <button
            type="button"
            className="link"
            onClick={() => void app.openLink({ url: card.url })}
          >
            {card.more
              ? t(`Ver ${card.more} más`, `See ${card.more} more`)
              : t('Abrir mi planilla', 'Open my sheet')}
          </button>
        </footer>
      </div>
    </LangProvider>
  )
}

createRoot(document.getElementById('root')!).render(<Root />)
