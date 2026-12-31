'use client'

import { useEffect, useId, useRef, useState } from 'react'

import {
  frequencyLabel,
  MAX_NAME,
  type Habit,
  type HabitInput,
} from '@/lib/habits'

function Fields({ habit }: { habit?: Habit }) {
  const id = useId()
  return (
    <>
      <div className={habit ? undefined : 'min-w-0 flex-1 basis-60'}>
        <label htmlFor={`${id}-name`} className="mb-1 block text-sm">
          {habit ? 'Nombre' : 'Nuevo hábito'}
        </label>
        <input
          id={`${id}-name`}
          name="name"
          required
          pattern=".*\S.*"
          title="Escribe un nombre"
          maxLength={MAX_NAME}
          autoComplete="off"
          defaultValue={habit?.name}
          className="field"
        />
      </div>
      <div className={habit ? undefined : 'basis-48'}>
        <label htmlFor={`${id}-freq`} className="mb-1 block text-sm">
          Frecuencia
        </label>
        <select
          id={`${id}-freq`}
          name="perWeek"
          defaultValue={habit?.perWeek ?? 7}
          className="field"
        >
          {[7, 6, 5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {frequencyLabel(n)}
            </option>
          ))}
        </select>
      </div>
    </>
  )
}

const read = (form: HTMLFormElement): HabitInput => {
  const data = new FormData(form)
  return {
    name: String(data.get('name')).trim(),
    perWeek: Number(data.get('perWeek')),
  }
}

export function AddHabit({
  onAdd,
}: {
  onAdd: (input: HabitInput) => Promise<boolean>
}) {
  const [busy, setBusy] = useState(false)
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={async (event) => {
        event.preventDefault()
        const form = event.currentTarget
        setBusy(true)
        if (await onAdd(read(form))) form.reset()
        setBusy(false)
      }}
    >
      <Fields />
      <button type="submit" disabled={busy} className="btn-primary min-w-28">
        {busy ? 'Agregando…' : 'Agregar'}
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
      className="bg-sheet text-ink m-auto w-[min(30rem,calc(100vw-2rem))] rounded-[3px] p-0"
    >
      <form
        className="p-5"
        onSubmit={(event) => {
          event.preventDefault()
          onSave(read(event.currentTarget))
          dialog.current?.close()
        }}
      >
        <h2 id={title} className="mb-4 text-3xl leading-none">
          Editar hábito
        </h2>
        <div className="flex flex-col gap-4">
          <Fields habit={habit} />
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="submit" className="btn-primary">
            Guardar
          </button>
          <button
            type="button"
            className="btn-quiet"
            onClick={() => dialog.current?.close()}
          >
            Cancelar
          </button>
          {!confirming && (
            <button
              type="button"
              className="btn-quiet text-error ml-auto"
              onClick={() => setConfirming(true)}
            >
              Eliminar
            </button>
          )}
        </div>
        {confirming && (
          <div role="alert" className="border-rule mt-5 border-t pt-4">
            <p>
              Se borra el hábito con sus {habit.days.length} marcas. No se puede
              deshacer.
            </p>
            <button
              type="button"
              autoFocus
              className="btn border-error text-error hover:bg-error/10 mt-3 border"
              onClick={() => {
                onDelete()
                dialog.current?.close()
              }}
            >
              Eliminar definitivamente
            </button>
          </div>
        )}
      </form>
    </dialog>
  )
}
