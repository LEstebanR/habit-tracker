'use client'

import Link from 'next/link'
import { useSyncExternalStore } from 'react'

import { localize } from '@/lib/i18n'
import { readCopy, readSheet } from '@/lib/local'

import { useLang, useT } from './lang'

const never = () => () => {}

/** Entra a la planilla de este navegador: para empezar no hace falta cuenta. */
export function StartLink() {
  const lang = useLang()
  const t = useT()
  const mine = useSyncExternalStore(
    never,
    () => readSheet().length > 0 || readCopy() !== null,
    () => false
  )
  return (
    <Link href={localize('/planilla', lang)} className="btn-primary">
      {mine
        ? t('Abrir mi planilla', 'Open my sheet')
        : t('Empezar', 'Get started')}
    </Link>
  )
}
