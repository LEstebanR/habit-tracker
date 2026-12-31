'use client'

import { useState } from 'react'

import { saveTimeZone } from '@/app/actions'
import { authClient } from '@/lib/auth-client'

export function ConsentForm() {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')

  async function answer(accept: boolean) {
    setState('busy')
    if (accept) {
      // Quien conecta sin haber abierto la app aún no tiene zona horaria.
      await saveTimeZone(
        Intl.DateTimeFormat().resolvedOptions().timeZone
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
          {state === 'busy' ? 'Un momento…' : 'Dar acceso'}
        </button>
        <button
          type="button"
          className="btn-quiet"
          disabled={state === 'busy'}
          onClick={() => answer(false)}
        >
          Rechazar
        </button>
      </div>
      <p role="status" className="text-error mt-3 empty:mt-0">
        {state === 'failed' &&
          'No se pudo completar. Vuelve a tu asistente y conéctalo otra vez.'}
      </p>
    </div>
  )
}
