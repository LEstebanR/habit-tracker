'use client'

import { useState } from 'react'

import { deleteAccount } from '@/app/actions'
import { authClient } from '@/lib/auth-client'
import { forgetAccount, readQueue } from '@/lib/local'

import { useLang, useT } from './lang'

/** Carga completa: no debe quedar nada de la cuenta en memoria. */
function leave(lang: string) {
  forgetAccount()
  location.replace(`/${lang}`)
}

export function SignOut({
  className = 'btn-line',
  noteClassName = 'mt-3',
}: {
  className?: string
  noteClassName?: string
}) {
  const lang = useLang()
  const t = useT()
  const [problem, setProblem] = useState('')
  return (
    <>
      <button
        type="button"
        className={className}
        onClick={async () => {
          if (readQueue().length) {
            setProblem(
              t(
                'Hay marcas sin guardar. Vuelve a tu planilla con conexión antes de salir.',
                'Some marks aren’t saved yet. Open your sheet while online before signing out.'
              )
            )
            return
          }
          const { error } = await authClient
            .signOut()
            .catch((error: unknown) => ({ error }))
          if (error)
            setProblem(t('No se pudo cerrar la sesión.', 'Couldn’t sign out.'))
          else leave(lang)
        }}
      >
        {t('Cerrar sesión', 'Sign out')}
      </button>
      <p role="status" className={`text-error empty:hidden ${noteClassName}`}>
        {problem}
      </p>
    </>
  )
}

export function DeleteAccount() {
  const lang = useLang()
  const t = useT()
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  if (!asking) {
    return (
      <button
        type="button"
        className="btn-danger"
        onClick={() => setAsking(true)}
      >
        {t('Eliminar mi cuenta', 'Delete my account')}
      </button>
    )
  }
  return (
    <div role="alert">
      <p>
        {t(
          'Se borran tus hábitos, todas tus marcas y los permisos de tus asistentes. No se puede deshacer.',
          'This deletes your habits, all your marks and your assistants’ access. It can’t be undone.'
        )}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn-danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            try {
              await deleteAccount()
              await authClient.signOut().catch(() => {})
              leave(lang)
            } catch {
              setFailed(true)
              setBusy(false)
            }
          }}
        >
          {t('Eliminar definitivamente', 'Delete for good')}
        </button>
        <button
          type="button"
          autoFocus
          className="btn-quiet"
          disabled={busy}
          onClick={() => setAsking(false)}
        >
          {t('Cancelar', 'Cancel')}
        </button>
      </div>
      {failed && (
        <p className="text-error mt-3">
          {t(
            'No se pudo eliminar. Inténtalo otra vez.',
            'Couldn’t delete it. Try again.'
          )}
        </p>
      )}
    </div>
  )
}
