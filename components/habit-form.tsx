'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { MAX_NAME, type Habit, type HabitInput } from '@/lib/habits'

import { FrequencyField, readSchedule } from './frequency-field'
import { useT } from './lang'

function Fields({ habit }: { habit?: Habit }) {
  const id = useId()
  const t = useT()
  return (
    <>
      <div>
        <label htmlFor={`${id}-name`} className="field-label">
          {habit ? t('Nombre', 'Name') : t('Nuevo hábito', 'New habit')}
        </label>
        <input
          id={`${id}-name`}
          name="name"
          required
          pattern=".*\S.*"
          title={t('Escribe un nombre', 'Enter a name')}
          maxLength={MAX_NAME}
          autoComplete="off"
          defaultValue={habit?.name}
          className="field"
        />
      </div>
      <FrequencyField habit={habit} />
    </>
  )
}

const read = (form: HTMLFormElement): HabitInput => {
  const data = new FormData(form)
  return {
    name: String(data.get('name')).trim(),
    ...readSchedule(data),
  }
}

export function AddHabit({
  onAdd,
}: {
  onAdd: (input: HabitInput) => Promise<boolean>
}) {
  const t = useT()
  const [busy, setBusy] = useState(false)
  const [round, setRound] = useState(0)
  return (
    <form
      className="flex max-w-3xl flex-col gap-5"
      onSubmit={async (event) => {
        event.preventDefault()
        setBusy(true)
        if (await onAdd(read(event.currentTarget))) setRound((n) => n + 1)
        setBusy(false)
      }}
    >
      {/* Al agregar, los campos vuelven a empezar. */}
      <Fields key={round} />
      <button
        type="submit"
        disabled={busy}
        className="btn-primary sm:self-start sm:px-8"
      >
        {busy ? t('Agregando…', 'Adding…') : t('Agregar', 'Add')}
      </button>
    </form>
  )
}

export function EditHabit({
  habit,
  paused,
  place,
  count,
  onSave,
  onPause,
  onUp,
  onDown,
  onEnd,
  onDelete,
  onClose,
}: {
  habit: Habit
  paused: boolean
  /** Puesto en la planilla, desde 1. */
  place: number
  count: number
  onSave: (input: HabitInput) => void
  onPause: () => void
  /** Sin función, no hay a dónde moverlo. */
  onUp?: () => void
  onDown?: () => void
  /** Sale de la planilla y conserva sus marcas. */
  onEnd: () => void
  /** Se borra con sus marcas. */
  onDelete: () => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const t = useT()
  const [confirming, setConfirming] = useState(false)
  const marks = habit.days.length
  const erase = (label: string) => (
    <button
      type="button"
      className="btn-danger"
      onClick={() => {
        onDelete()
        dialog.current?.close()
      }}
    >
      {label}
    </button>
  )

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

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
      <form
        className="p-5 sm:p-7"
        onSubmit={(event) => {
          event.preventDefault()
          onSave(read(event.currentTarget))
          dialog.current?.close()
        }}
      >
        <h2
          id={title}
          className={`text-5xl leading-[0.9] ${confirming ? 'mb-3' : 'mb-6'}`}
        >
          {confirming
            ? t('Eliminar hábito', 'Delete habit')
            : t('Editar hábito', 'Edit habit')}
        </h2>
        <div hidden={confirming} className="flex flex-col gap-5">
          <Fields habit={habit} />
        </div>
        {!paused && count > 1 && (
          <div
            hidden={confirming}
            role="group"
            aria-labelledby={`${title}-orden`}
            className="border-rule-strong mt-7 border-t pt-5"
          >
            <p id={`${title}-orden`} className="field-label">
              {t('Orden en la planilla', 'Order on your sheet')}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="btn-line"
                disabled={!onUp}
                onClick={onUp}
              >
                {t('Mover arriba', 'Move up')}
              </button>
              <button
                type="button"
                className="btn-line"
                disabled={!onDown}
                onClick={onDown}
              >
                {t('Mover abajo', 'Move down')}
              </button>
              <p role="status" className="text-ink-soft tabular-nums">
                {t(`Puesto ${place} de ${count}`, `${place} of ${count}`)}
              </p>
            </div>
          </div>
        )}
        <div
          hidden={confirming}
          className="border-rule-strong mt-6 flex items-center gap-4 border-t pt-5"
        >
          <button
            type="button"
            className="btn-line shrink-0"
            onClick={() => {
              onPause()
              dialog.current?.close()
            }}
          >
            {paused ? t('Reanudar', 'Resume') : t('Pausar', 'Pause')}
          </button>
          <p className="text-ink-soft">
            {paused
              ? t(
                  'Está en pausa. Al reanudarlo, la racha sigue donde quedó.',
                  'It’s paused. When you resume, the streak picks up where it was.'
                )
              : t(
                  'En pausa sale de la planilla y conserva la racha.',
                  'Pausing takes it off your sheet and keeps the streak.'
                )}
          </p>
        </div>
        <div hidden={confirming} className="mt-8 flex flex-wrap gap-3">
          <button type="submit" className="btn-primary">
            {t('Guardar', 'Save')}
          </button>
          <button
            type="button"
            className="btn-quiet"
            onClick={() => dialog.current?.close()}
          >
            {t('Cancelar', 'Cancel')}
          </button>
          <button
            type="button"
            className="btn-quiet text-error ml-auto"
            onClick={() => setConfirming(true)}
          >
            {t('Eliminar', 'Delete')}
          </button>
        </div>
        {confirming && (
          <div role="alert" className="text-lg">
            <p className="break-words">{habit.name}</p>
            {marks > 0 ? (
              <>
                <p className="mt-6 text-xl font-semibold">
                  {t(
                    `¿Conservas ${marks === 1 ? 'su marca' : `sus ${marks} marcas`}?`,
                    `Keep its ${marks === 1 ? 'mark' : `${marks} marks`}?`
                  )}
                </p>
                <p className="mt-1">
                  {t(
                    'Si las conservas, sale de la planilla y sigue en los gráficos, con la fecha en que lo eliminaste. Si las borras, no se puede deshacer.',
                    'If you keep them, it leaves your sheet and stays in your charts, with the date you deleted it. If you delete them, it can’t be undone.'
                  )}
                </p>
              </>
            ) : (
              <p className="mt-6">
                {t(
                  'Aún no tiene marcas: se borra por completo.',
                  'It has no marks yet, so it will be gone completely.'
                )}
              </p>
            )}
            <div className="choices mt-7">
              {marks > 0 && (
                <button
                  type="button"
                  autoFocus
                  className="btn-line"
                  onClick={() => {
                    onEnd()
                    dialog.current?.close()
                  }}
                >
                  {t('Eliminar y conservarlas', 'Delete, keep marks')}
                </button>
              )}
              {erase(
                marks > 0
                  ? t('Borrar todo', 'Delete everything')
                  : t('Eliminar', 'Delete')
              )}
              <button
                type="button"
                className="btn-quiet"
                onClick={() => setConfirming(false)}
              >
                {t('Volver', 'Back')}
              </button>
            </div>
          </div>
        )}
      </form>
    </dialog>
  )
}
