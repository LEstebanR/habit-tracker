import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="mx-auto max-w-[84rem] px-4 py-24 sm:px-8">
      <h1 className="text-7xl leading-[0.86] sm:text-9xl">
        Esta página no existe
      </h1>
      <p className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn bg-ink text-paper hover:bg-ink/85">
          Ir al inicio
        </Link>
        <Link href="/blog" className="btn-quiet">
          Ver el blog
        </Link>
      </p>
    </main>
  )
}
