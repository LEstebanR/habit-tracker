'use client'

import Link from 'next/link'
import { useSyncExternalStore } from 'react'

import { localize } from '@/lib/i18n'
import { readCopy, readSheet } from '@/lib/local'

import { useLang, useT } from './lang'

const never = () => () => {}

type Mine = 'account' | 'device' | null
const readMine = (): Mine =>
  readSheet().length ? 'device' : readCopy() ? 'account' : null

/** Lleva a entrar, o a la planilla si este navegador ya tiene una. */
export function StartLink() {
  const lang = useLang()
  const t = useT()
  const mine = useSyncExternalStore<Mine>(never, readMine, () => null)
  const href =
    mine === 'device'
      ? localize('/planilla', lang)
      : mine === 'account'
        ? `/${lang}`
        : `/${lang}/entrar`
  return (
    <Link href={href} className="btn-primary">
      {mine
        ? t('Abrir mi planilla', 'Open my sheet')
        : t('Empezar', 'Get started')}
    </Link>
  )
}
