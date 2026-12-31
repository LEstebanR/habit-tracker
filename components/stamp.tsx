'use client'

import { shortDay, type Day } from '@/lib/dates'
import { siteName } from '@/lib/site'

import { useLang } from './lang'

/** Sello de caucho: cierra el día cuando no queda nada por marcar. */
export function Stamp({ day }: { day: Day }) {
  const lang = useLang()
  return (
    <span aria-hidden="true" className="stamp">
      <span>{siteName(lang)}</span>
      <span className="border-t-2 pt-1">
        {shortDay(day, lang)} {day.slice(0, 4)}
      </span>
    </span>
  )
}
