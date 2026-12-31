'use client'

import { useState } from 'react'

import { saveDevice } from '@/app/actions'
import { authClient } from '@/lib/auth-client'

import { useLang, useT } from './lang'

export function ConsentForm() {
  const lang = useLang()
  const t = useT()
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')

  async function answer(accept: boolean) {
    setState('busy')
    if (accept) {
      // Quien conecta sin haber abierto la app aún no tiene zona horaria ni idioma.
      await saveDevice(
        Intl.DateTimeFormat().resolvedOptions().timeZone,
        lang
      ).catch(() => {})
    }
    const { error } = await authClient.oauth2
      .consent({ accept })
      .catch((error: unknown) => ({ error }))
    if (error) setState('failed')
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="btn-primary"
          disabled={state === 'busy'}
          onClick={() => answer(true)}
        >
          {state === 'busy'
            ? t('Un momento…', 'One moment…')
            : t('Dar acceso', 'Allow')}
        </button>
        <button
          type="button"
          className="btn-line"
          disabled={state === 'busy'}
          onClick={() => answer(false)}
        >
          {t('Rechazar', 'Deny')}
        </button>
      </div>
      <p role="status" className="text-error mt-3 empty:mt-0">
        {state === 'failed' &&
          t(
            'No se pudo completar. Vuelve a tu asistente y conéctalo otra vez.',
            'Something went wrong. Go back to your assistant and connect it again.'
          )}
      </p>
    </div>
  )
}
