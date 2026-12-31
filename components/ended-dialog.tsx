'use client'

import { useEffect, useId, useRef } from 'react'

import { shortDay } from '@/lib/dates'
import type { Habit } from '@/lib/habits'

import { useLang, useT } from './lang'

/** Un hábito eliminado que conserva sus marcas: volver a llevarlo o borrarlas. */
export function EndedDialog({
  habit,
  onRestore,
  onDelete,
  onClose,
}: {
  habit: Habit
  onRestore: () => void
  onDelete: () => void
  onClose: () => void
}) {
  const lang = useLang()
  const t = useT()
  const title = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => dialog.current?.showModal(), [])
  const then = (run: () => void) => () => {
    run()
    dialog.current?.close()
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current.close()
      }}
      className="modal"
    >
      <div className="p-5 sm:p-7">
        <h2 id={title} className="text-5xl leading-[0.9] break-words">
          {habit.name}
        </h2>
        <p className="mt-4 text-lg">
          {t(
            `Lo eliminaste el ${shortDay(habit.endedOn!, lang)}. Sus ${habit.days.length} marcas siguen en los gráficos.`,
            `You deleted it on ${shortDay(habit.endedOn!, lang)}. Its ${habit.days.length} marks are still in your charts.`
          )}
        </p>
        <div className="mt-7 flex flex-wrap gap-2">
          <button type="button" className="btn-line" onClick={then(onRestore)}>
            {t('Volver a llevarlo', 'Track it again')}
          </button>
          <button type="button" className="btn-danger" onClick={then(onDelete)}>
            {t('Borrar sus marcas', 'Delete its marks')}
          </button>
          <button
            type="button"
            className="btn-quiet"
            onClick={() => dialog.current?.close()}
          >
            {t('Cerrar', 'Close')}
          </button>
        </div>
      </div>
    </dialog>
  )
}
