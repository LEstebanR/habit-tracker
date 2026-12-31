'use client'

import { useState, useTransition } from 'react'

import { removeConnection } from '@/app/actions'
import { shortDay, type Day } from '@/lib/dates'

import { useLang, useT } from './lang'

type Connection = { clientId: string; name: string; since: Day }

export function Connections({ connections }: { connections: Connection[] }) {
  const lang = useLang()
  const t = useT()
  const [list, setList] = useState(connections)
  const [failed, setFailed] = useState(false)
  const [busy, start] = useTransition()

  return (
    <>
      <ul className="border-ink border-y-2">
        {list.map(({ clientId, name, since }) => (
          <li
            key={clientId}
            className="border-rule-strong flex flex-wrap items-center justify-between gap-x-6 border-b py-2 last:border-b-0"
          >
            <span className="text-lg">
              <strong className="font-semibold">{name}</strong>{' '}
              <span className="text-ink-soft">
                {t('desde el', 'since')} {shortDay(since, lang)}
              </span>
            </span>
            <button
              type="button"
              className="btn-danger my-1"
              aria-label={t(`Desconectar ${name}`, `Disconnect ${name}`)}
              disabled={busy}
              onClick={() =>
                start(async () => {
                  try {
                    await removeConnection(clientId)
                    setList((all) => all.filter((c) => c.clientId !== clientId))
                    setFailed(false)
                  } catch {
                    setFailed(true)
                  }
                })
              }
            >
              {t('Desconectar', 'Disconnect')}
            </button>
          </li>
        ))}
        {list.length === 0 && (
          <li className="py-4 text-lg">
            {t('Todavía no hay ninguno.', 'None yet.')}
          </li>
        )}
      </ul>
      <p role="status" className="text-error mt-3 empty:mt-0">
        {failed &&
          t(
            'No se pudo desconectar. Inténtalo otra vez.',
            'Couldn’t disconnect. Try again.'
          )}
      </p>
    </>
  )
}
