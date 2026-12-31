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
  onSave,
  onDelete,
  onClose,
}: {
  habit: Habit
  onSave: (input: HabitInput) => void
  onDelete: () => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const t = useT()
  const [confirming, setConfirming] = useState(false)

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
        <h2 id={title} className="mb-6 text-5xl leading-[0.9]">
          {t('Editar hábito', 'Edit habit')}
        </h2>
        <div className="flex flex-col gap-5">
          <Fields habit={habit} />
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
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
          {!confirming && (
            <button
              type="button"
              className="btn-quiet text-error ml-auto"
              onClick={() => setConfirming(true)}
            >
              {t('Eliminar', 'Delete')}
            </button>
          )}
        </div>
        {confirming && (
          <div
            role="alert"
            className="border-error mt-6 border-t-2 pt-4 text-lg"
          >
            <p>
              {t(
                `Se borra el hábito con sus ${habit.days.length} marcas. No se puede deshacer.`,
                `This deletes the habit and its ${habit.days.length} marks. It can’t be undone.`
              )}
            </p>
            <button
              type="button"
              autoFocus
              className="btn-danger mt-4"
              onClick={() => {
                onDelete()
                dialog.current?.close()
              }}
            >
              {t('Eliminar definitivamente', 'Delete for good')}
            </button>
          </div>
        )}
      </form>
    </dialog>
  )
}
