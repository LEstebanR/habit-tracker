'use client'

import { useState } from 'react'
import { createPortal } from 'react-dom'

import { authClient } from '@/lib/auth-client'

import { useLang, useT } from './lang'

export function GoogleButton({
  label,
  quiet = false,
}: {
  label: string
  /** Solo texto, para quien ya tiene cuenta. */
  quiet?: boolean
}) {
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

  const busy = state === 'busy'
  return (
    <>
      <button
        type="button"
        className={
          quiet
            ? 'flex min-h-11 items-center underline-offset-4 hover:underline'
            : 'btn-primary'
        }
        disabled={busy}
        onClick={enter}
      >
        {/* Los dos textos ocupan el mismo lugar: el botón no cambia de ancho. */}
        <span className="grid justify-items-center *:[grid-area:1/1]">
          <span className={busy ? 'invisible' : ''}>{label}</span>
          <span className={busy ? '' : 'invisible'}>
            {t('Abriendo…', 'Opening…')}
          </span>
        </span>
      </button>
      {/* En el body: flota sobre la página sin mover nada. */}
      {state === 'failed' &&
        createPortal(
          <div
            role="alert"
            className="toast bg-sheet text-ink border-ink page-shadow fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-center gap-3 border-y-2 py-2 pr-1 pl-4"
          >
            <p className="flex-1 py-1">
              {t(
                'No se pudo conectar con Google. Inténtalo otra vez en un momento.',
                'Couldn’t reach Google. Try again in a moment.'
              )}
            </p>
            <button
              type="button"
              className="btn-quiet"
              onClick={() => setState('idle')}
            >
              {t('Cerrar', 'Close')}
            </button>
          </div>,
          document.body
        )}
    </>
  )
}
