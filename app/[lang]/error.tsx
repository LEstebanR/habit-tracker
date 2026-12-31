'use client'

import { useT } from '@/components/lang'

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useT()
  return (
    <main className="mx-auto max-w-xl px-5 py-24">
      <h1 className="text-5xl leading-none">
        {t('No se pudo abrir la planilla', 'Your sheet couldn’t be opened')}
      </h1>
      <p className="mt-4">
        {t(
          'Falló la conexión con la base de datos. Tus marcas siguen guardadas.',
          'The connection to the database failed. Your marks are still saved.'
        )}
      </p>
      <button className="btn-primary mt-8" onClick={reset}>
        {t('Reintentar', 'Try again')}
      </button>
    </main>
  )
}
