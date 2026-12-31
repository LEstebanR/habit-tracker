'use client'

import { useState } from 'react'

import { useT } from './lang'

/** Texto para pegar en otro lado, con su botón. */
export function CopyField({ label, value }: { label: string; value: string }) {
  const t = useT()
  const [copied, setCopied] = useState(false)
  return (
    <div className="border-ink bg-sheet flex flex-col gap-3 border-2 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-2 sm:pl-4">
      <code
        aria-label={label}
        className="min-w-0 flex-1 font-sans text-lg [overflow-wrap:anywhere]"
      >
        {value}
      </code>
      <button
        type="button"
        className="btn-primary min-w-28"
        onClick={async () => {
          await navigator.clipboard.writeText(value)
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        }}
      >
        <span role="status">
          {copied ? t('Copiado', 'Copied') : t('Copiar', 'Copy')}
        </span>
      </button>
    </div>
  )
}
