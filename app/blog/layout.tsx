import Link from 'next/link'

import { Brand } from '@/components/brand'

export default function BlogLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header className="theme-light bg-highlight print:hidden">
        <nav
          aria-label="Principal"
          className="mx-auto flex h-20 max-w-[84rem] items-center gap-6 px-4 sm:px-8"
        >
          <Link
            href="/"
            className="font-display flex min-h-11 items-center text-3xl leading-none font-bold"
          >
            Hoy también
          </Link>
          <Link
            href="/blog"
            className="ml-auto flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
          >
            Blog
          </Link>
          <Link href="/" className="btn bg-ink text-paper hover:bg-ink/85">
            Abrir mi planilla
          </Link>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="border-rule border-t print:hidden">
        <div className="mx-auto flex max-w-[84rem] flex-wrap items-center gap-x-8 px-4 py-8 sm:px-8">
          <Link
            href="/"
            className="font-display mr-auto flex min-h-11 items-center text-3xl leading-none font-bold"
          >
            <Brand />
          </Link>
          <Link
            href="/blog"
            className="flex min-h-11 items-center underline-offset-4 hover:underline"
          >
            Blog
          </Link>
          <Link
            href="/demo"
            className="flex min-h-11 items-center underline-offset-4 hover:underline"
          >
            Probar el demo
          </Link>
        </div>
      </footer>
    </>
  )
}
