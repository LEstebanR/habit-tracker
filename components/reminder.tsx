'use client'

import Link from 'next/link'
import { useState, useSyncExternalStore } from 'react'

import { saveDevice, saveReminder } from '@/app/actions'
import { localize } from '@/lib/i18n'

import { useLang, useT } from './lang'
import { Select } from './select'

const DEFAULT_HOUR = 20

const never = () => () => {}

function readSupport() {
  if ('PushManager' in window && 'serviceWorker' in navigator) {
    return Notification.permission === 'denied' ? 'denied' : 'ok'
  }
  return /iPhone|iPad/.test(navigator.userAgent) ? 'install' : 'none'
}

async function subscribe(publicKey: string) {
  if ((await Notification.requestPermission()) !== 'granted') return null
  await navigator.serviceWorker.register('/sw.js')
  const { pushManager } = await navigator.serviceWorker.ready
  const subscription = await pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: publicKey,
  })
  return subscription.toJSON()
}

/** Un aviso al día, a la hora que elija la persona y solo si falta algo. */
export function Reminder({
  hour: saved,
  publicKey,
}: {
  hour: number | null
  publicKey: string
}) {
  const lang = useLang()
  const t = useT()
  const support = useSyncExternalStore(never, readSupport, () => 'ok')
  const [hour, setHour] = useState(saved ?? DEFAULT_HOUR)
  const [active, setActive] = useState(saved !== null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')

  // A mano: Intl usa espacios distintos en el servidor y en el navegador.
  const label = (h: number) =>
    `${h % 12 || 12} ${h < 12 ? t('a. m.', 'AM') : t('p. m.', 'PM')}`

  async function save(next: number | null) {
    setBusy(true)
    setStatus('')
    try {
      if (next === null) {
        await saveReminder(null)
        setStatus(t('Recordatorio apagado.', 'Reminder off.'))
      } else {
        const subscription = await subscribe(publicKey)
        if (!subscription) {
          setStatus(
            t(
              'Tu navegador no dio permiso para enviarte avisos.',
              'Your browser didn’t allow notifications.'
            )
          )
          return
        }
        await saveDevice(Intl.DateTimeFormat().resolvedOptions().timeZone, lang)
        await saveReminder(next, subscription)
        setStatus(
          t(
            `Listo. Te avisamos a las ${label(next)}.`,
            `Done. We’ll remind you at ${label(next)}.`
          )
        )
      }
      setActive(next !== null)
    } catch {
      setStatus(
        t(
          'No se pudo guardar. Inténtalo otra vez.',
          'Couldn’t save it. Try again.'
        )
      )
    } finally {
      setBusy(false)
    }
  }

  if (support === 'install') {
    return (
      <p>
        {t(
          'En iPhone, los avisos solo llegan si agregas la app a la pantalla de inicio. Ábrela desde ahí y vuelve a esta página.',
          'On iPhone, reminders only work once the app is on your home screen. Open it from there and come back to this page.'
        )}{' '}
        <Link href={localize('/instalar', lang)} className="link">
          {t('Ver los pasos', 'See the steps')}
        </Link>
      </p>
    )
  }
  if (support === 'none') {
    return (
      <p>
        {t(
          'Este navegador no admite avisos. Prueba desde el celular.',
          'This browser doesn’t support notifications. Try it on your phone.'
        )}
      </p>
    )
  }

  return (
    <>
      <p>
        {t(
          'Un aviso al día, solo si te falta algo por marcar.',
          'One reminder a day, only if something is left to mark.'
        )}
      </p>
      {support === 'denied' && (
        <p className="text-error mt-2">
          {t(
            'Tienes bloqueados los avisos de este sitio. Actívalos en los ajustes del navegador.',
            'Notifications are blocked for this site. Turn them on in your browser settings.'
          )}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div className="w-36">
          <label htmlFor="hora" className="field-label">
            {t('Hora', 'Time')}
          </label>
          <Select
            id="hora"
            value={hour}
            onChange={(event) => setHour(Number(event.target.value))}
          >
            {Array.from({ length: 24 }, (_, h) => (
              <option key={h} value={h}>
                {label(h)}
              </option>
            ))}
          </Select>
        </div>
        <button
          type="button"
          className="btn-line"
          disabled={busy || support === 'denied'}
          onClick={() => save(hour)}
        >
          {active ? t('Guardar', 'Save') : t('Activar', 'Turn on')}
        </button>
        {active && (
          <button
            type="button"
            className="btn-quiet"
            disabled={busy}
            onClick={() => save(null)}
          >
            {t('Apagar', 'Turn off')}
          </button>
        )}
      </div>
      <p role="status" className="mt-3 empty:mt-0">
        {status}
      </p>
    </>
  )
}
