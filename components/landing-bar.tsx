'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import { Brand } from './brand'
import { GoogleButton } from './google-button'
import { useLang } from './lang'

/** Aparece cuando el inicio y el cierre, que ya tienen botón, no están a la vista. */
export function LandingBar() {
  const lang = useLang()
  const [on, setOn] = useState(false)

  useEffect(() => {
    const visible = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target)
        else visible.delete(target)
      }
      setOn(visible.size === 0)
    })
    document
      .querySelectorAll('[data-has-cta]')
      .forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <div
      inert={!on}
      className={`bg-paper border-rule fixed inset-x-0 top-0 z-20 border-b transition-transform duration-300 ease-(--ease-pen) ${on ? '' : '-translate-y-full'}`}
    >
      <div className="mx-auto flex h-16 max-w-[84rem] items-center justify-between px-4 sm:px-8">
        <a
          href="#inicio"
          className="font-display flex min-h-11 items-center text-3xl leading-none font-bold"
        >
          <Brand />
        </a>
        <Link
          href={`/${lang}/blog`}
          className="mr-3 ml-auto flex min-h-11 items-center px-2 font-semibold underline-offset-4 hover:underline sm:mr-5"
        >
          Blog
        </Link>
        <GoogleButton />
      </div>
    </div>
  )
}
