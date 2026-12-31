'use client'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-5 py-24">
      <h1 className="text-5xl leading-none">No se pudo abrir la planilla</h1>
      <p className="mt-4">
        Falló la conexión con la base de datos. Tus marcas siguen guardadas.
      </p>
      <button className="btn-primary mt-8" onClick={reset}>
        Reintentar
      </button>
    </main>
  )
}
