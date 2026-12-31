'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'

import {
  addDays,
  makeDay,
  MONTHS,
  parts,
  shortDay,
  startOfWeek,
  todayIn,
  type Day,
} from '@/lib/dates'
import {
  bestStreak,
  currentStreak,
  frequencyLabel,
  streakLabel,
  isActive,
  isPaused,
  type Habit,
} from '@/lib/habits'

import { localize } from '@/lib/i18n'

import { AccountMenu } from './account-menu'
import { Brand } from './brand'
import { Chevron } from './chevron'
import { EndedDialog } from './ended-dialog'
import { GoogleButton } from './google-button'
import { AddHabit, EditHabit } from './habit-form'
import { useLang, useT } from './lang'
import { PausedList } from './paused-list'
import { ThemeSwitch } from './preferences'
import { Select } from './select'
import { MonthSheet, WeekSheet } from './sheets'
import { Colophon } from './site-chrome'
import { StartLink } from './start-link'
import { TodayList } from './today-list'
import {
  usePlanner,
  type PlannerActions,
  type PlannerMode,
} from './use-planner'
import { Welcome } from './welcome'
import { YearGraph } from './year-graph'

function watchClock(notify: () => void) {
  const timer = setInterval(notify, 30_000)
  document.addEventListener('visibilitychange', notify)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', notify)
  }
}

/** Permite abrir la planilla sin conexión. */
async function prepareOffline() {
  const { serviceWorker } = navigator
  if (process.env.NODE_ENV !== 'production' || !serviceWorker) return
  await serviceWorker.register('/sw.js')
  const first = !serviceWorker.controller
  const { active } = await serviceWorker.ready
  active?.postMessage({
    type: 'guardar',
    page: first ? location.pathname : '',
    files: performance
      .getEntriesByType('resource')
      .map(({ name }) => name)
      .filter((name) => name.startsWith(`${location.origin}/_next/static/`)),
  })
}

export function Planner({
  mode,
  name,
  habits: loaded,
  serverToday,
  loadedAt,
  timeZone,
  savedLang,
  actions,
}: {
  mode: PlannerMode
  /** De quién es la cuenta. */
  name?: string
  habits: Habit[]
  serverToday: Day
  loadedAt?: number
  timeZone?: string | null
  savedLang?: string | null
  actions?: PlannerActions
}) {
  const lang = useLang()
  const t = useT()
  const today = useSyncExternalStore(
    watchClock,
    () => todayIn(),
    () => serverToday
  )
  const {
    habits: all,
    ready,
    fresh,
    notice,
    waiting,
    moving,
    toggle,
    add,
    update,
    pause,
    move,
    end,
    restore,
    remove,
  } = usePlanner({ loaded, loadedAt, mode, actions, today })
  const [picked, setPicked] = useState<Day | null>(null)
  const [filter, setFilter] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  // Quien empieza de cero sigue en ese paso hasta que diga «Listo».
  const [starting, setStarting] = useState(true)

  useEffect(() => {
    if (mode !== 'demo') prepareOffline().catch(() => {})
  }, [mode])

  // Los asistentes conectados necesitan saber el «hoy» y el idioma de la persona.
  const saveDevice = actions?.saveDevice
  useEffect(() => {
    const here = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (saveDevice && (here !== timeZone || lang !== savedLang)) {
      saveDevice(here, lang).catch(() => {})
    }
  }, [saveDevice, timeZone, lang, savedLang])

  const habits = useMemo(() => all.filter(isActive), [all])
  const marks = useMemo(
    () => new Map(all.map((h) => [h.id, new Set(h.days)])),
    [all]
  )
  const paused = all.filter((h) => !h.endedOn && isPaused(h))
  const ended = all.filter((h) => h.endedOn)
  const cursor = picked ?? today
  const { year, month } = parts(cursor)
  const now = parts(today)
  const week = startOfWeek(cursor)
  const selected = all.find((h) => h.id === filter)
  const edited = all.find((h) => h.id === editing)
  const place = habits.findIndex((h) => h.id === editing)
  // El año cuenta todo lo hecho, también lo que está en pausa o se eliminó.
  const graphHabits = useMemo(
    () =>
      selected
        ? [selected]
        : all
            .filter((h) => !h.endedOn || h.endedOn >= `${year}-01-01`)
            .sort((a, b) => Number(!!a.endedOn) - Number(!!b.endedOn)),
    [selected, all, year]
  )
  /** En un mes o una semana ya pasados también sale lo que se eliminó después. */
  const during = (from: Day, to: Day) =>
    to >= today
      ? habits
      : [
          ...habits,
          ...ended.filter((h) => h.days.some((d) => d >= from && d <= to)),
        ]
  const monthEnd = addDays(
    makeDay(year + Math.floor((month + 1) / 12), (month + 1) % 12, 1),
    -1
  )
  const [began, setBegan] = useState(false)
  if (ready && !moving && !began && !all.length) setBegan(true)
  const welcome = ready && began && starting

  const goTo = (day: Day) => setPicked(day === today ? null : day)
  const goToMonth = (y: number, m: number) =>
    goTo(y === now.year && m === now.month ? today : makeDay(y, m, 1))

  const sheet = {
    marks,
    today,
    fresh,
    onToggle: toggle,
    onEdit: (habit: Habit) => setEditing(habit.id),
    onMove: move,
  }

  return (
    <div className="mx-auto min-h-dvh max-w-[84rem] px-4 sm:px-8">
      <header className="flex min-h-20 items-center gap-x-1">
        <Link
          href={mode === 'account' ? `/${lang}` : `/${lang}?inicio`}
          className="font-display mr-auto flex min-h-11 items-center text-3xl leading-none font-bold"
        >
          <Brand />
        </Link>
        {mode === 'account' && <AccountMenu name={name} />}
        <ThemeSwitch />
        {mode === 'local' && habits.length > 0 && (
          <GoogleButton label={t('Crear cuenta', 'Create account')} />
        )}
        {mode === 'demo' && <StartLink />}
      </header>
      {mode === 'demo' && (
        <p className="text-lg">
          <strong>Demo.</strong> {t('Nada se guarda.', 'Nothing is saved.')}{' '}
          <Link href={`/${lang}?inicio`} className="link">
            {t('Volver al inicio', 'Back to homepage')}
          </Link>
        </p>
      )}
      {mode === 'local' && (
        <p className="text-ink-soft">
          {t(
            'Sin cuenta, tu planilla solo se guarda en este navegador. Si borras sus datos, la pierdes.',
            'Without an account, your sheet is only saved in this browser. If you clear its data, you lose it.'
          )}
        </p>
      )}
      <div role="status">
        {(notice || waiting) && (
          <p
            className={`bg-sheet my-3 border-2 px-4 py-3 text-lg ${notice?.kind === 'error' ? 'border-error text-error' : 'border-ink'}`}
          >
            {notice?.text ??
              t(
                'Sin conexión. Sigue marcando: se guarda solo cuando vuelva.',
                'You’re offline. Keep marking: it will save when you’re back.'
              )}
          </p>
        )}
      </div>

      <main className={ready || loaded.length ? '' : 'invisible'}>
        {welcome && (
          <Welcome
            habits={all}
            onAdd={add}
            onRemove={remove}
            onDone={() => setStarting(false)}
          />
        )}
        {habits.length > 0 && (
          <TodayList
            habits={habits}
            today={today}
            fresh={fresh}
            onToggle={toggle}
          />
        )}
        {habits.length > 0 && (
          <>
            <div className="mt-14 sm:mt-20">
              <h2 className="text-6xl leading-[0.85] tracking-[-0.01em] first-letter:uppercase sm:text-7xl">
                {MONTHS[lang][month]}{' '}
                <span className="text-ink-soft font-normal">{year}</span>
              </h2>
            </div>

            <nav
              aria-label={t('Meses', 'Months')}
              className="sheet:flex mt-7 hidden items-end"
            >
              <button
                type="button"
                aria-label={t(`Ir a ${year - 1}`, `Go to ${year - 1}`)}
                className="btn-icon"
                onClick={() => goToMonth(year - 1, month)}
              >
                <Chevron to="left" />
              </button>
              {MONTHS[lang].map((name, m) => (
                <button
                  key={name}
                  type="button"
                  aria-current={m === month ? 'true' : undefined}
                  className={`font-display flex-1 rounded-t-[3px] text-2xl leading-none font-bold capitalize transition-colors duration-150 ${
                    m === month
                      ? 'bg-ink text-paper h-13'
                      : `hover:bg-rule h-12 ${makeDay(year, m, 1) > today ? 'text-ink-soft font-normal' : ''}`
                  }`}
                  onClick={() => goToMonth(year, m)}
                >
                  {name}
                </button>
              ))}
              <button
                type="button"
                aria-label={t(`Ir a ${year + 1}`, `Go to ${year + 1}`)}
                className="btn-icon"
                onClick={() => goToMonth(year + 1, month)}
              >
                <Chevron to="right" />
              </button>
            </nav>

            <nav
              aria-label={t('Semanas', 'Weeks')}
              className="sheet:hidden mt-4 flex min-h-14 items-center"
            >
              <button
                type="button"
                aria-label={t('Semana anterior', 'Previous week')}
                className="btn-icon -ml-3"
                onClick={() => goTo(addDays(week, -7))}
              >
                <Chevron to="left" />
              </button>
              <span className="font-display min-w-36 text-center text-2xl leading-none font-bold tabular-nums">
                {shortDay(week, lang)} – {shortDay(addDays(week, 6), lang)}
              </span>
              <button
                type="button"
                aria-label={t('Semana siguiente', 'Next week')}
                className="btn-icon"
                onClick={() => goTo(addDays(week, 7))}
              >
                <Chevron to="right" />
              </button>
              {week !== startOfWeek(today) && (
                <button
                  type="button"
                  className="link ml-auto"
                  onClick={() => setPicked(null)}
                >
                  {t('Volver a hoy', 'Back to today')}
                </button>
              )}
            </nav>

            <div className="sheet:block hidden">
              <MonthSheet
                {...sheet}
                habits={during(makeDay(year, month, 1), monthEnd)}
                year={year}
                month={month}
              />
            </div>
            <div className="sheet:hidden -mx-4 sm:mx-0">
              <WeekSheet
                {...sheet}
                habits={during(week, addDays(week, 6))}
                start={week}
              />
            </div>
          </>
        )}

        {paused.length > 0 && (
          <PausedList
            habits={paused}
            today={today}
            onResume={pause}
            onEdit={(habit) => setEditing(habit.id)}
          />
        )}

        {!welcome && (
          <div className="mt-8">
            <AddHabit onAdd={add} />
          </div>
        )}

        {all.length > 0 && (
          <section className="mt-20" aria-labelledby="constancia">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <div className="flex items-center">
                <h2 id="constancia" className="text-5xl leading-none">
                  {t(`Constancia en ${year}`, `Your ${year}`)}
                </h2>
                <button
                  type="button"
                  aria-label={t(`Ver ${year - 1}`, `Show ${year - 1}`)}
                  className="btn-icon sheet:hidden ml-auto"
                  onClick={() => goToMonth(year - 1, month)}
                >
                  <Chevron to="left" />
                </button>
                <button
                  type="button"
                  aria-label={t(`Ver ${year + 1}`, `Show ${year + 1}`)}
                  className="btn-icon sheet:hidden -mr-3.5"
                  onClick={() => goToMonth(year + 1, month)}
                >
                  <Chevron to="right" />
                </button>
              </div>
              <div className="w-full sm:w-72">
                <label htmlFor="filtro" className="field-label">
                  {t('Mostrar', 'Show')}
                </label>
                <Select
                  id="filtro"
                  value={selected?.id ?? ''}
                  onChange={(event) => setFilter(event.target.value || null)}
                >
                  <option value="">
                    {t('Todos los hábitos', 'All habits')}
                  </option>
                  {all.map((habit) => (
                    <option key={habit.id} value={habit.id}>
                      {habit.name}
                      {habit.endedOn && t(' (eliminado)', ' (deleted)')}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="mt-6">
              <YearGraph habits={graphHabits} year={year} today={today} />
            </div>
            <table className="border-ink mt-10 w-full border-collapse border-y-2 text-left text-lg">
              <thead className="text-base">
                <tr className="border-rule-strong border-b">
                  <th scope="col" className="py-2 pl-3 font-normal">
                    {t('Hábito', 'Habit')}
                  </th>
                  <th
                    scope="col"
                    className="hidden py-2 font-normal sm:table-cell"
                  >
                    {t('Frecuencia', 'Frequency')}
                  </th>
                  <th scope="col" className="py-2 text-right font-normal">
                    {t('Días', 'Days')}
                    {/* El título ya dice el año. */}
                    <span className="max-sm:hidden">
                      {' '}
                      {t('en', 'in')} {year}
                    </span>
                  </th>
                  <th
                    scope="col"
                    className="hidden py-2 text-right font-normal sm:table-cell"
                  >
                    {t('Racha', 'Streak')}
                  </th>
                  <th
                    scope="col"
                    className="py-2 pr-3 pl-5 text-right font-normal"
                  >
                    {t('Mejor', 'Best')}
                  </th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {graphHabits.map((habit) => (
                  <tr
                    key={habit.id}
                    className="border-rule hover:bg-shade border-b transition-colors duration-150 last:border-b-0"
                  >
                    <th scope="row" className="px-3 py-2 font-semibold">
                      <button
                        type="button"
                        className="min-h-11 text-left underline-offset-4 hover:underline"
                        onClick={() => setEditing(habit.id)}
                      >
                        {habit.name}
                        {habit.endedOn && (
                          <span className="text-ink-soft block text-base font-normal">
                            {t('Eliminado el', 'Deleted on')}{' '}
                            {shortDay(habit.endedOn, lang)}
                          </span>
                        )}
                      </button>
                    </th>
                    <td className="hidden py-3 sm:table-cell">
                      {frequencyLabel(habit, lang)}
                    </td>
                    <td className="py-3 text-right">
                      {
                        habit.days.filter((d) => d.startsWith(`${year}-`))
                          .length
                      }
                    </td>
                    <td className="hidden py-3 pl-3 text-right sm:table-cell">
                      {habit.endedOn
                        ? '–'
                        : streakLabel(currentStreak(habit, today), habit, lang)}
                    </td>
                    <td className="py-3 pr-3 pl-5 text-right whitespace-nowrap">
                      {streakLabel(bestStreak(habit), habit, lang)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>

      <footer className="border-rule sticky top-[100vh] mt-20 border-t py-4">
        <div className="gap-x-8 sm:flex sm:items-center">
          <nav
            aria-label={t('Pie de página', 'Footer')}
            className="grid grid-cols-2 gap-x-6 sm:flex sm:gap-x-8"
          >
            <Link
              href={localize('/instalar', lang)}
              className="flex min-h-11 items-center underline-offset-4 hover:underline"
            >
              {t('En tu celular', 'On your phone')}
            </Link>
            <Link
              href={localize('/privacidad', lang)}
              className="flex min-h-11 items-center underline-offset-4 hover:underline"
            >
              {t('Privacidad', 'Privacy')}
            </Link>
          </nav>
          <Colophon lang={lang} className="sm:justify-start" />
        </div>
      </footer>

      {edited?.endedOn && (
        <EndedDialog
          key={edited.id}
          habit={edited}
          onRestore={() => restore(edited)}
          onDelete={() => remove(edited)}
          onClose={() => setEditing(null)}
        />
      )}
      {edited && !edited.endedOn && (
        <EditHabit
          key={edited.id}
          habit={edited}
          onSave={(input) => update(edited, input)}
          onEnd={() => end(edited)}
          onDelete={() => remove(edited)}
          paused={isPaused(edited)}
          onPause={() => pause(edited)}
          place={place + 1}
          count={habits.length}
          onUp={place > 0 ? () => move(edited, habits[place - 1]) : undefined}
          onDown={
            place >= 0 && place < habits.length - 1
              ? () => move(edited, habits[place + 1])
              : undefined
          }
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
