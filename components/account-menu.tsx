'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { localize } from '@/lib/i18n'

import { SignOut } from './account-actions'
import { Chevron } from './chevron'
import { useLang, useT } from './lang'

const ITEM =
  'border-rule hover:bg-shade flex min-h-12 w-full items-center border-b px-4 text-left text-lg transition-colors duration-150 focus-visible:-outline-offset-2'

/** El nombre de la persona abre lo que puede hacer con su cuenta. */
export function AccountMenu({ name }: { name?: string }) {
  const lang = useLang()
  const t = useT()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const outside = (event: Event) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div ref={box} className="relative min-w-0">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="menu-cuenta"
        className="btn-quiet max-w-full pr-3"
        onClick={() => setOpen(!open)}
      >
        <span className="sr-only">{t('Cuenta de', 'Account:')} </span>
        <span className="max-w-[8rem] truncate sm:max-w-[16rem]">
          {name?.split(' ')[0] || t('Cuenta', 'Account')}
        </span>
        <Chevron
          className={`shrink-0 transition-[rotate] duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        id="menu-cuenta"
        hidden={!open}
        className="menu absolute top-full right-0 z-30 mt-1 w-64"
      >
        <Link href={localize('/cuenta', lang)} className={ITEM}>
          {t('Tu cuenta', 'Your account')}
        </Link>
        <Link href={localize('/conectar', lang)} className={ITEM}>
          {t('Conectar asistente', 'Connect assistant')}
        </Link>
        <Link href={localize('/instalar', lang)} className={ITEM}>
          {t('Tenerla en el celular', 'Get it on your phone')}
        </Link>
        <SignOut className={`${ITEM} border-b-0`} noteClassName="px-4 pb-3" />
      </div>
    </div>
  )
}
