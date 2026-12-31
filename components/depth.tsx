'use client'

import { useEffect, useRef } from 'react'

const reduced = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Escribe en su caja --px y --py (puntero, de -1 a 1) y --s (cuánto ha pasado
 * por la pantalla, de 0 a 1) para que el CSS incline lo que haya dentro.
 */
export function Depth({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current
    if (!el || reduced()) return
    const now = { px: 0, py: 0, s: 0 }
    const goal = { ...now }
    let frame = 0

    const tick = () => {
      let moving = false
      for (const key of ['px', 'py', 's'] as const) {
        const gap = goal[key] - now[key]
        if (Math.abs(gap) > 0.001) moving = true
        now[key] += moving ? gap * 0.12 : gap
        el.style.setProperty(`--${key}`, now[key].toFixed(4))
      }
      frame = moving ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      goal.px = (event.clientX / innerWidth) * 2 - 1
      goal.py = (event.clientY / innerHeight) * 2 - 1
      wake()
    }
    const onScroll = () => {
      const { top, height } = el.getBoundingClientRect()
      // No innerHeight: cambia cuando el celular esconde su barra.
      const screen = document.documentElement.clientHeight
      const passed = (screen - top) / (screen + height)
      goal.s = Math.min(1, Math.max(0, passed))
      wake()
    }
    onScroll()
    addEventListener('pointermove', onPointer, { passive: true })
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('pointermove', onPointer)
      removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div ref={box} className={className}>
      {children}
    </div>
  )
}
