'use client'

import { useState } from 'react'

import { authClient } from '@/lib/auth-client'

import { useLang, useT } from './lang'

export function GoogleButton({ label }: { label?: string }) {
  const lang = useLang()
  const t = useT()
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')

  async function enter() {
    setState('busy')
    const { error } = await authClient.signIn
      .social({ provider: 'google', callbackURL: `/${lang}` })
      .catch((error: unknown) => ({ error }))
    if (error) setState('failed')
  }

  return (
    <div>
      <button
        type="button"
        className="btn-primary"
        disabled={state === 'busy'}
        onClick={enter}
      >
        {state === 'busy'
          ? t('Abriendo…', 'Opening…')
          : (label ?? t('Abrir mi planilla', 'Open my sheet'))}
      </button>
      <p role="status" className="text-error mt-2 max-w-72 text-sm empty:mt-0">
        {state === 'failed' &&
          t(
            'No se pudo conectar con Google. Inténtalo otra vez en un momento.',
            'Couldn’t reach Google. Try again in a moment.'
          )}
      </p>
    </div>
  )
}
