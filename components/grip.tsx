'use client'

import { useT } from './lang'

/** De aquí se toma una fila para cambiarla de lugar. */
export function Grip({
  name,
  position,
  count,
  className = '',
  ...events
}: {
  name: string
  position: number
  count: number
  className?: string
} & Pick<React.ComponentProps<'button'>, 'onPointerDown' | 'onKeyDown'>) {
  const t = useT()
  return (
    <button
      type="button"
      title={t('Arrastra para ordenar', 'Drag to reorder')}
      aria-label={t(
        `Mover ${name}, puesto ${position} de ${count}. Usa las flechas arriba y abajo`,
        `Move ${name}, position ${position} of ${count}. Use the up and down arrows`
      )}
      className={`text-ink-soft hover:text-ink hover:bg-shade grid shrink-0 cursor-grab touch-none place-items-center select-none focus-visible:-outline-offset-2 active:cursor-grabbing ${className}`}
      {...events}
    >
      <svg viewBox="0 0 12 20" aria-hidden="true" className="h-4 fill-current">
        {[4, 10, 16].map((y) => (
          <g key={y}>
            <circle cx="3" cy={y} r="1.6" />
            <circle cx="9" cy={y} r="1.6" />
          </g>
        ))}
      </svg>
    </button>
  )
}
