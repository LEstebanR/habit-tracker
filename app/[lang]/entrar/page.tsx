import type { Metadata } from 'next'

import { GoogleButton } from '@/components/google-button'
import { Notice } from '@/components/notice'
import { asLang, tr } from '@/lib/i18n'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: tr(asLang((await params).lang))('Entrar', 'Sign in'),
    robots: { index: false },
  }
}

/** Primer paso al conectar un asistente sin haber entrado a la app. */
export default async function SignIn({ params }: Props) {
  const t = tr(asLang((await params).lang))
  return (
    <Notice
      title={t(
        'Entra para conectar tu asistente',
        'Sign in to connect your assistant'
      )}
    >
      <p className="mb-6">
        {t(
          'Usa la misma cuenta de Google de tu planilla. En el paso siguiente ves qué podrá hacer y decides.',
          'Use the same Google account as your sheet. Next you’ll see what it can do, and you decide.'
        )}
      </p>
      <GoogleButton label={t('Continuar con Google', 'Continue with Google')} />
    </Notice>
  )
}
