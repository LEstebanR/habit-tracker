'use client'

import { useEffect, useState } from 'react'

/**
 * Reproduce una vez, al cargar, las animaciones [data-view] de globals.css.
 * Al terminar quita el atributo para que las marcas nuevas no esperen turno.
 */
export function PlayOnce({
  lasts,
  children,
}: {
  lasts: number
  children: React.ReactNode
}) {
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setPlaying(false), lasts)
    return () => clearTimeout(timer)
  }, [lasts])

  return <div data-view={playing ? 'play' : undefined}>{children}</div>
}
