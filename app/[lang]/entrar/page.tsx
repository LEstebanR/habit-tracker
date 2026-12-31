import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { Brand } from '@/components/brand'
import { GoogleButton } from '@/components/google-button'
import { Notice } from '@/components/notice'
import { getUser } from '@/lib/auth'
import { asLang, localize, tr } from '@/lib/i18n'

type Props = {
  params: Promise<{ lang: string }>
  searchParams: Promise<{ client_id?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: tr(asLang((await params).lang))('Entrar', 'Sign in'),
    robots: { index: false },
  }
}

/** Entrada a la app y primer paso al conectar un asistente sin sesión. */
export default async function SignIn({ params, searchParams }: Props) {
  const lang = asLang((await params).lang)
  const t = tr(lang)
  // Lo agrega el servidor de OAuth cuando quien llega es un asistente.
  const assistant = Boolean((await searchParams).client_id)
  if (!assistant && (await getUser())) redirect(`/${lang}`)

  const google = (
    <GoogleButton label={t('Continuar con Google', 'Continue with Google')} />
  )
  if (assistant) {
    return (
      <Notice
        title={t(
          'Entra para conectar tu asistente',
          'Sign in to connect your assistant'
        )}
      >
        <p className="mb-6">
          {t(
            'Usa la misma cuenta de tu planilla. Después decides si le das acceso.',
            'Use the same account as your sheet. Then you decide whether to allow access.'
          )}
        </p>
        {google}
      </Notice>
    )
  }
  return (
    <>
      <header className="mx-auto max-w-[40rem] px-4 pt-6 sm:px-8">
        <Link
          href={`/${lang}`}
          className="font-display inline-flex min-h-11 items-center text-3xl leading-none font-bold"
        >
          <Brand />
        </Link>
      </header>
      <Notice title={t('Entra y empieza hoy', 'Sign in and start today')}>
        <p className="mb-6">
          {t(
            'Tu planilla queda en tu cuenta y la abres desde el celular o el computador.',
            'Your sheet lives in your account, so you can open it on your phone or computer.'
          )}
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {google}
          <Link href={localize('/planilla', lang)} className="link">
            {t('Probar sin cuenta', 'Try it without an account')}
          </Link>
        </div>
        <p className="text-ink-soft mt-6">
          {t(
            'Sin cuenta, tu planilla solo se guarda en este navegador. Si borras sus datos, la pierdes. Puedes pasarla a tu cuenta cuando quieras.',
            'Without an account, your sheet is only saved in this browser. If you clear its data, you lose it. You can move it to your account anytime.'
          )}
        </p>
      </Notice>
    </>
  )
}
