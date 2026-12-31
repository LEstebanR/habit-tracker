'use client'

/**
 * Corre antes del primer dibujo. En el navegador React no ejecuta scripts y
 * avisa en desarrollo: por eso ahí cambia de tipo.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
