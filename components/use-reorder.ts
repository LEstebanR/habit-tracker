import { useEffect, useRef, useState } from 'react'

import type { Habit } from '@/lib/habits'

type Drag = {
  id: string
  from: number
  to: number
  /** Cuánto se ha movido la fila, en píxeles. */
  dy: number
  height: number
}

/** Franja junto al borde de la pantalla donde la página avanza sola. */
const EDGE = 72

/**
 * Ordenar las filas arrastrándolas. Mientras tanto solo se desplazan a la
 * vista: el orden cambia al soltar.
 */
export function useReorder(
  habits: Habit[],
  onMove?: (habit: Habit, target: Habit) => void
) {
  const [drag, setDrag] = useState<Drag | null>(null)
  const stop = useRef<() => void>(undefined)
  useEffect(() => () => stop.current?.(), [])

  // Lo eliminado va al final y no se ordena.
  const movable = habits.filter((h) => !h.endedOn)

  function start(event: React.PointerEvent<HTMLElement>, habit: Habit) {
    if (event.button !== 0 || !onMove) return
    event.preventDefault()
    stop.current?.()
    const box = event.currentTarget.closest('[data-sheet]')!
    const rows = [...box.querySelectorAll('[data-habit]')]
      .slice(0, movable.length)
      .map((row) => row.getBoundingClientRect())
    const from = movable.indexOf(habit)
    const middle = (i: number) => rows[i].top + rows[i].height / 2
    const origin = event.clientY + scrollY
    let pointer = event.clientY
    let now: Drag = {
      id: habit.id,
      from,
      to: from,
      dy: 0,
      height: rows[from].height,
    }
    setDrag(now)

    const update = () => {
      const first = rows[0].top - rows[from].top
      const last = rows.at(-1)!.bottom - rows[from].bottom
      const dy = Math.min(last, Math.max(first, pointer + scrollY - origin))
      const at = middle(from) + dy
      let to = from
      // Cambia de puesto al pasar la mitad de la fila vecina.
      while (to > 0 && at < middle(to - 1) + now.height / 2) to--
      if (to === from) {
        while (to < rows.length - 1 && at > middle(to + 1) - now.height / 2) {
          to++
        }
      }
      if (dy !== now.dy || to !== now.to) {
        now = { ...now, dy, to }
        setDrag(now)
      }
    }
    let frame = requestAnimationFrame(function step() {
      if (pointer < EDGE) scrollBy(0, -8)
      else if (pointer > innerHeight - EDGE) scrollBy(0, 8)
      update()
      frame = requestAnimationFrame(step)
    })
    const track = (e: PointerEvent) => {
      if (e.pointerId === event.pointerId) pointer = e.clientY
    }
    const drop = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return
      track(e)
      update()
      stop.current?.()
      if (now.to !== from) onMove(habit, movable[now.to])
    }
    const cancel = () => stop.current?.()
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && cancel()
    addEventListener('pointermove', track)
    addEventListener('pointerup', drop)
    addEventListener('pointercancel', cancel)
    addEventListener('keydown', escape)
    stop.current = () => {
      cancelAnimationFrame(frame)
      removeEventListener('pointermove', track)
      removeEventListener('pointerup', drop)
      removeEventListener('pointercancel', cancel)
      removeEventListener('keydown', escape)
      stop.current = undefined
      setDrag(null)
    }
  }

  function press(event: React.KeyboardEvent<HTMLElement>, habit: Habit) {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key]
    if (!step || !onMove) return
    event.preventDefault()
    const target = movable[movable.indexOf(habit) + step]
    if (!target) return
    const grip = event.currentTarget
    onMove(habit, target)
    // Al cambiar de lugar, la fila puede perder el foco.
    requestAnimationFrame(() => grip.focus())
  }

  /** Desplazamiento de una fila mientras se arrastra. */
  const offset = (index: number) => {
    if (!drag) return 0
    const { from, to, dy, height } = drag
    if (index === from) return dy
    if (index > from && index <= to) return -height
    if (index < from && index >= to) return height
    return 0
  }

  return {
    sorting: drag !== null,
    row: (habit: Habit, index: number) => ({
      'data-habit': habit.id,
      'data-dragged': drag?.id === habit.id ? '' : undefined,
      style: drag
        ? ({ '--shift': `${offset(index)}px` } as React.CSSProperties)
        : undefined,
    }),
    /** Nada si no hay entre qué ordenar. */
    grip: (habit: Habit) =>
      onMove && !habit.endedOn && movable.length > 1
        ? {
            position: movable.indexOf(habit) + 1,
            count: movable.length,
            onPointerDown: (e: React.PointerEvent<HTMLElement>) =>
              start(e, habit),
            onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => press(e, habit),
          }
        : null,
  }
}
