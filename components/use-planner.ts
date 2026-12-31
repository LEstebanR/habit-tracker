'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

import type { Day } from '@/lib/dates'
import {
  restore as restored,
  togglePause,
  withMark,
  type Habit,
  type HabitInput,
  type Pause,
} from '@/lib/habits'
import type { Lang } from '@/lib/i18n'
import {
  dequeue,
  enqueue,
  readCopy,
  readQueue,
  readSheet,
  withQueue,
  writeCopy,
  writeSheet,
} from '@/lib/local'

import { useT } from './lang'

export type PlannerActions = {
  setMark: (habitId: string, day: Day, done: boolean) => Promise<boolean>
  createHabit: (input: HabitInput, startsOn: Day) => Promise<Habit>
  updateHabit: (id: string, input: HabitInput) => Promise<void>
  deleteHabit: (id: string) => Promise<void>
  endHabit: (id: string, day: Day) => Promise<void>
  restoreHabit: (id: string, pauses: Pause[]) => Promise<void>
  setPauses: (id: string, pauses: Pause[]) => Promise<void>
  orderHabits: (ids: string[]) => Promise<void>
  importHabits: (habits: Habit[]) => Promise<void>
  saveDevice: (timeZone: string, lang: Lang) => Promise<void>
}

/** En la cuenta, en este navegador o de prueba. */
export type PlannerMode = 'account' | 'local' | 'demo'

export type Notice = { text: string; kind: 'error' | 'info' }

const RETRY_MS = 30_000

/**
 * La planilla y todo lo que se le puede hacer. Cada cambio se ve de inmediato;
 * las marcas esperan en una cola si no hay conexión y lo demás se revierte.
 */
export function usePlanner({
  loaded,
  loadedAt = 0,
  mode,
  actions,
  today,
}: {
  loaded: Habit[]
  loadedAt?: number
  mode: PlannerMode
  actions?: PlannerActions
  today: Day
}) {
  const t = useT()
  const router = useRouter()
  const [habits, setHabits] = useState(loaded)
  const [source, setSource] = useState(loaded)
  const [ready, setReady] = useState(mode === 'demo')
  const [fresh, setFresh] = useState<string | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [waiting, setWaiting] = useState(false)
  // Trae una planilla de este dispositivo: no es una cuenta que empieza de cero.
  const [moving, setMoving] = useState(false)
  const busy = useRef(0)
  const flushing = useRef(false)

  // Llegaron datos nuevos del servidor (por ejemplo, marcas hechas en el celular).
  if (source !== loaded) {
    setSource(loaded)
    setHabits(
      ready && mode === 'account' ? withQueue(loaded, readQueue()) : loaded
    )
  }

  const fail = (text: string) => setNotice({ text, kind: 'error' })

  /** Envía las marcas en espera, en orden, hasta donde alcance la conexión. */
  const flush = useCallback(async () => {
    if (!actions || flushing.current) return
    flushing.current = true
    try {
      for (let next = readQueue()[0]; next; next = readQueue()[0]) {
        // Si es `false`, el hábito ya no existe y la marca sobra.
        await actions.setMark(next.habitId, next.day, next.done)
        dequeue(next)
      }
      setWaiting(false)
    } catch {
      setWaiting(true)
    } finally {
      flushing.current = false
    }
  }, [actions])

  // Lo que solo sabe el navegador se lee después del primer dibujo.
  const start = useRef(() => {
    if (mode === 'local') setHabits(readSheet())
    if (mode === 'account') {
      const copy = readCopy()
      const newest = copy && copy.loadedAt >= loadedAt ? copy.habits : loaded
      setHabits(withQueue(newest, readQueue()))
      void flush()
      const mine = readSheet()
      if (mine.length && actions) {
        setMoving(true)
        writeSheet([])
        actions.importHabits(mine).then(
          () => {
            setNotice({
              kind: 'info',
              text: t(
                'Listo: tu planilla de este dispositivo ya está en tu cuenta.',
                'Done: the sheet from this device is now in your account.'
              ),
            })
            router.refresh()
          },
          () => {
            writeSheet(mine)
            fail(
              t(
                'No se pudo pasar tu planilla a la cuenta. Sigue en este dispositivo; recarga para intentarlo otra vez.',
                'Your sheet couldn’t be moved to your account. It’s still on this device; reload to try again.'
              )
            )
          }
        )
      }
    }
    setReady(true)
  })
  useEffect(() => start.current(), [])

  useEffect(() => {
    if (!ready) return
    if (mode === 'local') writeSheet(habits)
    if (mode === 'account') writeCopy({ loadedAt, habits })
  }, [ready, mode, habits, loadedAt])

  // La misma planilla abierta en otra pestaña.
  useEffect(() => {
    if (mode !== 'local') return
    const sync = () => setHabits(readSheet())
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [mode])

  useEffect(() => {
    if (mode !== 'account') return
    const wake = () => {
      if (document.visibilityState !== 'visible') return
      void flush().then(() => {
        if (navigator.onLine && !busy.current && !readQueue().length) {
          router.refresh()
        }
      })
    }
    document.addEventListener('visibilitychange', wake)
    window.addEventListener('online', wake)
    return () => {
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('online', wake)
    }
  }, [mode, router, flush])

  useEffect(() => {
    if (!waiting) return
    const timer = setInterval(() => void flush(), RETRY_MS)
    return () => clearInterval(timer)
  }, [waiting, flush])

  async function save(
    run: (api: PlannerActions) => Promise<void>,
    undo: () => void,
    message: string
  ) {
    if (!actions) return true
    busy.current++
    try {
      await run(actions)
      setNotice(null)
      return true
    } catch {
      undo()
      fail(message)
      return false
    } finally {
      busy.current--
    }
  }

  const replace = (id: string, change: (habit: Habit) => Habit) =>
    setHabits((list) => list.map((h) => (h.id === id ? change(h) : h)))

  function toggle(habit: Habit, day: Day) {
    const done = !habits.find((h) => h.id === habit.id)!.days.includes(day)
    replace(habit.id, (h) => withMark(h, day, done))
    setFresh(done ? habit.id + day : null)
    if (!actions) return
    if (enqueue({ habitId: habit.id, day, done })) return void flush()
    // El navegador no deja guardar la cola: se envía de una vez.
    void save(
      async (api) => void (await api.setMark(habit.id, day, done)),
      () => replace(habit.id, (h) => withMark(h, day, !done)),
      t(
        `No se guardó la marca de «${habit.name}». Revisa la conexión e inténtalo otra vez.`,
        `The mark for “${habit.name}” wasn’t saved. Check your connection and try again.`
      )
    )
  }

  function add(input: HabitInput) {
    if (!actions) {
      const id = crypto.randomUUID()
      setHabits((list) => [
        ...list,
        { ...input, id, startsOn: today, days: [] },
      ])
      return Promise.resolve(true)
    }
    return save(
      async (api) => {
        const habit = await api.createHabit(input, today)
        setHabits((list) => [...list, habit])
      },
      () => {},
      t(
        `No se pudo agregar «${input.name}». Inténtalo otra vez.`,
        `“${input.name}” couldn’t be added. Try again.`
      )
    )
  }

  const unsaved = (habit: Habit) =>
    t(
      `No se guardaron los cambios de «${habit.name}».`,
      `The changes to “${habit.name}” weren’t saved.`
    )

  function update(habit: Habit, input: HabitInput) {
    const { name, perWeek, weekdays } = habit
    replace(habit.id, (h) => ({ ...h, ...input }))
    void save(
      (api) => api.updateHabit(habit.id, input),
      () => replace(habit.id, (h) => ({ ...h, name, perWeek, weekdays })),
      unsaved(habit)
    )
  }

  function pause(habit: Habit) {
    const { pauses = [] } = togglePause(habit, today)
    replace(habit.id, (h) => ({ ...h, pauses }))
    void save(
      (api) => api.setPauses(habit.id, pauses),
      () => replace(habit.id, (h) => ({ ...h, pauses: habit.pauses })),
      unsaved(habit)
    )
  }

  /** Cambia de lugar con el vecino que se ve; los pausados no cuentan. */
  /** Lo pone en el puesto de otro y corre los demás. */
  function move(habit: Habit, target: Habit) {
    const before = habits
    const after = before.filter((h) => h.id !== habit.id)
    const to = before.findIndex((h) => h.id === target.id)
    after.splice(to, 0, habit)
    setHabits(after)
    void save(
      (api) => api.orderHabits(after.map((h) => h.id)),
      () => setHabits(before),
      unsaved(habit)
    )
  }

  /** Eliminar conservando las marcas. */
  function end(habit: Habit) {
    replace(habit.id, (h) => ({ ...h, endedOn: today }))
    void save(
      (api) => api.endHabit(habit.id, today),
      () => replace(habit.id, (h) => ({ ...h, endedOn: null })),
      t(
        `No se pudo eliminar «${habit.name}».`,
        `“${habit.name}” couldn’t be deleted.`
      )
    )
  }

  function restore(habit: Habit) {
    const { pauses = [] } = restored(habit, today)
    replace(habit.id, (h) => ({ ...h, pauses, endedOn: null }))
    void save(
      (api) => api.restoreHabit(habit.id, pauses),
      () =>
        replace(habit.id, (h) => ({
          ...h,
          pauses: habit.pauses,
          endedOn: habit.endedOn,
        })),
      unsaved(habit)
    )
  }

  /** Borra el hábito con sus marcas. */
  function remove(habit: Habit) {
    const index = habits.indexOf(habit)
    setHabits((list) => list.filter((h) => h.id !== habit.id))
    return save(
      (api) => api.deleteHabit(habit.id),
      () => setHabits((list) => list.toSpliced(index, 0, habit)),
      t(
        `No se pudo eliminar «${habit.name}».`,
        `“${habit.name}” couldn’t be deleted.`
      )
    )
  }

  return {
    habits,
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
  }
}
