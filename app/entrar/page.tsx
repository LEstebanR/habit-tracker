import type { Metadata } from 'next'

import { GoogleButton } from '@/components/google-button'
import { Notice } from '@/components/notice'

export const metadata: Metadata = {
  title: 'Entrar',
  robots: { index: false },
}

/** Primer paso al conectar un asistente sin haber entrado a la app. */
export default function SignIn() {
  return (
    <Notice title="Entra para conectar tu asistente">
      <p className="mb-6">
        Usa la misma cuenta de Google de tu planilla. En el paso siguiente ves
        qué podrá hacer y decides.
      </p>
      <GoogleButton label="Continuar con Google" />
    </Notice>
  )
}
