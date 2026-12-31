'use client'

import { usePathname } from 'next/navigation'
import { useState, useSyncExternalStore } from 'react'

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

// Trazados a pluma, como las equis. Se muestra a qué se cambia.
const SUN = [
  'M12.3 7.600C9.500 7.400 7.500 9.500 7.600 12.200C7.700 14.800 9.700 16.500 12.200 16.400C14.800 16.300 16.500 14.400 16.400 11.900C16.300 9.300 14.500 7.700 11.600 7.700',
  'M12.100 1.900L11.900 4.200M19.300 4.900L17.600 6.500M22.100 12.100L19.800 11.900M19.100 19.200L17.500 17.400M11.900 22L12.100 19.700M4.800 19L6.500 17.500M1.900 11.800L4.200 12.100M5 4.700L6.500 6.500',
]
const MOON = [
  'M19.700 14.600C17 15.900 13.500 15.200 11.300 12.900C9.100 10.600 8.700 7.100 10.100 4.200C6.200 5.300 3.700 8.800 4.100 12.900C4.500 17.200 8 20.300 12.200 20.200C15.700 20.100 18.700 18 19.700 14.600Z',
]

/** Idioma y tema. Lo que se elija aquí también vale en lesteban.dev. */
export function Preferences({ className = '' }: { className?: string }) {
  const t = useT()
  const pathname = usePathname()
  const dark = useSyncExternalStore<boolean | null>(
    watchTheme,
    isDark,
    () => null
  )
  const [pressed, setPressed] = useState(false)
  const label = dark
    ? t('Modo claro', 'Light mode')
    : t('Modo oscuro', 'Dark mode')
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
        aria-label={label}
        title={label}
        className={`-mx-3 grid size-11 place-items-center rounded-[3px] transition-colors duration-150 hover:bg-current/10 ${dark === null ? 'invisible' : ''}`}
        onClick={() => {
          setPressed(true)
          setTheme(dark ? 'light' : 'dark')
        }}
      >
        <svg
          key={String(dark)}
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={`pen size-6 ${pressed ? 'pen-fresh' : ''}`}
        >
          {(dark ? SUN : MOON).map((d) => (
            <path key={d} d={d} pathLength={1} strokeWidth={2.4} />
          ))}
        </svg>
      </button>
    </div>
  )
}
