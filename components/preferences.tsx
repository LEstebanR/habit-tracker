'use client'

import { usePathname } from 'next/navigation'
import { useSyncExternalStore } from 'react'

import { localize } from '@/lib/i18n'
import {
  isDark,
  LANG_COOKIE,
  remember,
  setTheme,
  watchTheme,
} from '@/lib/preferences'

import { useT } from './lang'

const LINK =
  'flex min-h-11 items-center underline-offset-4 hover:underline whitespace-nowrap'

/** Idioma y tema. Lo que se elija aquí también vale en lesteban.dev. */
export function Preferences({ className = '' }: { className?: string }) {
  const t = useT()
  const pathname = usePathname()
  const dark = useSyncExternalStore<boolean | null>(
    watchTheme,
    isDark,
    () => null
  )
  const other = t('en', 'es') as 'en' | 'es'

  return (
    <div className={`flex items-center gap-x-6 ${className}`}>
      {/* Carga completa, para que cambie también el idioma del documento. */}
      <a
        href={localize(pathname, other)}
        hrefLang={other}
        lang={other}
        className={LINK}
        onClick={() => remember(LANG_COOKIE, other)}
      >
        {t('English', 'Español')}
      </a>
      <button
        type="button"
        className={`${LINK} ${dark === null ? 'invisible' : ''}`}
        onClick={() => setTheme(dark ? 'light' : 'dark')}
      >
        {dark ? t('Modo claro', 'Light mode') : t('Modo oscuro', 'Dark mode')}
      </button>
    </div>
  )
}
