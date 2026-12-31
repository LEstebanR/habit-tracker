'use client'

import { createContext, useContext } from 'react'

import { tr, type Lang } from '@/lib/i18n'

const LangContext = createContext<Lang>('es')

export function LangProvider({
  lang,
  children,
}: {
  lang: Lang
  children: React.ReactNode
}) {
  return <LangContext value={lang}>{children}</LangContext>
}

export const useLang = () => useContext(LangContext)
export const useT = () => tr(useLang())
