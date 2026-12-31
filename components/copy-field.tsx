'use client'

import { useState } from 'react'

import { useT } from './lang'

/** Texto para pegar en otro lado, con su botón. */
export function CopyField({ label, value }: { label: string; value: string }) {
  const t = useT()
  const [copied, setCopied] = useState(false)
  return (
    <div className="border-ink bg-sheet flex flex-wrap items-center gap-x-4 gap-y-2 border-2 p-2 pl-4">
      <code
        aria-label={label}
        className="min-w-0 flex-1 basis-64 py-2 font-sans text-lg break-all"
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
