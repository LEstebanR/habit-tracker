/** Pantallas de un solo paso: entrar y dar permiso. */
export function Notice({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <main className="mx-auto max-w-[40rem] px-4 py-14 sm:px-8 sm:py-24">
      <h1 className="text-6xl leading-[0.88] tracking-[-0.01em] sm:text-8xl">
        {title}
      </h1>
      <div className="mt-8 text-lg leading-relaxed">{children}</div>
    </main>
  )
}
