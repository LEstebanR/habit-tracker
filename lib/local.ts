import type { Day } from './dates'
import { withMark, type Habit } from './habits'

/** Lo que se guarda en el navegador. Si no hay espacio o permiso, no pasa nada. */
function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

/** La planilla de quien aún no tiene cuenta. */
const SHEET = 'hoy:planilla'
export const readSheet = () => read<Habit[]>(SHEET) ?? []
export const writeSheet = (habits: Habit[]) =>
  write(SHEET, habits.length ? habits : null)

/** Marcas que aún no llegan al servidor. */
export type PendingMark = { habitId: string; day: Day; done: boolean }
const QUEUE = 'hoy:cola'
export const readQueue = () => read<PendingMark[]>(QUEUE) ?? []

const same = (a: PendingMark, b: PendingMark) =>
  a.habitId === b.habitId && a.day === b.day

/** La última decisión sobre una casilla reemplaza a la anterior. */
export const enqueue = (mark: PendingMark) =>
  write(QUEUE, [...readQueue().filter((m) => !same(m, mark)), mark])

/** Sale de la cola solo si nadie la cambió mientras se enviaba. */
export function dequeue(mark: PendingMark) {
  const rest = readQueue().filter((m) => !same(m, mark) || m.done !== mark.done)
  write(QUEUE, rest.length ? rest : null)
}

export const withQueue = (habits: Habit[], queue: PendingMark[]) =>
  queue.reduce(
    (list, { habitId, day, done }) =>
      list.map((h) => (h.id === habitId ? withMark(h, day, done) : h)),
    habits
  )

/** Última planilla vista, por si la página abre desde una copia vieja. */
const COPY = 'hoy:copia'
type Copy = { loadedAt: number; habits: Habit[] }
export const readCopy = () => read<Copy>(COPY)
export const writeCopy = (copy: Copy) => write(COPY, copy)

/** Al salir no queda nada de la cuenta en el navegador. */
export function forgetAccount() {
  write(QUEUE, null)
  write(COPY, null)
  navigator.serviceWorker?.controller?.postMessage({ type: 'olvidar' })
}
