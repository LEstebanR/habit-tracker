'use client'

import Link from 'next/link'
import { useSyncExternalStore } from 'react'

import { readCopy } from '@/lib/local'

const never = () => () => {}

/** Enlace para quien aún no tiene cuenta. Con sesión no aparece. */
export function PublicLink(props: React.ComponentProps<typeof Link>) {
  const signedIn = useSyncExternalStore(
    never,
    () => readCopy() !== null,
    () => false
  )
  return signedIn ? null : <Link {...props} />
}
