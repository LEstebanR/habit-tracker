'use client'

import { useT } from './lang'

export function Brand() {
  const t = useT()
  return (
    <>
      <span className="bg-highlight text-on-highlight mr-1.5 px-1 pb-0.5">
        {t('Hoy', 'Today')}
      </span>
      {t('también', 'too')}
    </>
  )
}
