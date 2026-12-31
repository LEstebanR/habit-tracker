'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { localize } from '@/lib/i18n'
import { readSheet } from '@/lib/local'

import { useLang } from './lang'

/** Instalada en el celular, la app abre en la planilla y no en la portada. */
export function ResumeSheet() {
  const router = useRouter()
  const lang = useLang()
  useEffect(() => {
    if (
      matchMedia('(display-mode: standalone)').matches &&
      !location.search.includes('inicio') &&
      readSheet().length
    ) {
      router.replace(localize('/planilla', lang))
    }
  }, [router, lang])
  return null
}
