'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Reproduce una vez las animaciones de su contenido (reglas [data-view] en
 * globals.css). En reposo no hay atributo, así que sin JavaScript todo se ve.
 */
export function InView({
  immediate = false,
  lasts = 2600,
  className,
  children,
}: {
  /** Arranca con la página, sin esperar al scroll. */
  immediate?: boolean
  /** Milisegundos que dura la secuencia completa. */
  lasts?: number
  className?: string
  children: React.ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  const [view, setView] = useState<'wait' | 'play' | undefined>(
    immediate ? 'play' : undefined
  )

  useEffect(() => {
    if (immediate || !box.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setView(entry.isIntersecting ? 'play' : 'wait')
        if (entry.isIntersecting) observer.disconnect()
      },
      { rootMargin: '0px 0px -18% 0px' }
    )
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [immediate])

  useEffect(() => {
    if (view !== 'play') return
    const timer = setTimeout(() => setView(undefined), lasts)
    return () => clearTimeout(timer)
  }, [view, lasts])

  return (
    <div ref={box} data-view={view} className={className}>
      {children}
    </div>
  )
}
