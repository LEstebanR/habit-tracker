'use client'

import { useState } from 'react'

import { authClient } from '@/lib/auth-client'

export function GoogleButton() {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')

  async function enter() {
    setState('busy')
    const { error } = await authClient.signIn
      .social({ provider: 'google', callbackURL: '/' })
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
        {state === 'busy' ? 'Abriendo Google…' : 'Entrar con Google'}
      </button>
      <p role="status" className="text-error mt-2 max-w-72 text-sm empty:mt-0">
        {state === 'failed' &&
          'No se pudo conectar con Google. Inténtalo otra vez en un momento.'}
      </p>
    </div>
  )
}
