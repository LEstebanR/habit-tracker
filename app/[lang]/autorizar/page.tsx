import { verifyOAuthQueryParams } from '@better-auth/oauth-provider'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'

import { ConsentForm } from '@/components/consent-form'
import { Notice } from '@/components/notice'
import { auth, getUser } from '@/lib/auth'
import { asLang, localize, tr, type Lang } from '@/lib/i18n'

type Params = Promise<{ lang: string }>

export async function generateMetadata({
  params,
}: {
  params: Params
}): Promise<Metadata> {
  return {
    title: tr(asLang((await params).lang))('Dar permiso', 'Allow access'),
    robots: { index: false },
    referrer: 'no-referrer',
  }
}

type Search = Promise<Record<string, string | string[] | undefined>>

/** Solo valen los parámetros que firmó nuestro propio servidor. */
async function readRequest(search: Awaited<Search>) {
  const params = new URLSearchParams(
    Object.entries(search).flatMap(([key, value]) =>
      [value ?? []].flat().map((v) => [key, v])
    )
  )
  const signed = new Set(['sig', 'ba_param', ...params.getAll('ba_param')])
  const query = new URLSearchParams([...params].filter(([k]) => signed.has(k)))
  const { secret } = await auth.$context
  if (!(await verifyOAuthQueryParams(query.toString(), secret))) return null
  const clientId = query.get('client_id')
  const redirect = query.get('redirect_uri')
  if (!clientId || !redirect) return null
  const client = await auth.api
    .getOAuthClientPublic({
      query: { client_id: clientId },
      headers: await headers(),
    })
    .catch(() => null)
  return client && { clientId, redirect, name: client.client_name }
}

/** Dominio al que vuelve la respuesta; las apps de escritorio usan otra forma. */
function destination(redirect: string, lang: Lang) {
  const url = new URL(redirect)
  if (['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    return tr(lang)(
      'una aplicación en este dispositivo',
      'an app on this device'
    )
  }
  return url.protocol === 'https:' ? url.host : redirect
}

export default async function Authorize({
  params,
  searchParams,
}: {
  params: Params
  searchParams: Search
}) {
  const lang = asLang((await params).lang)
  const t = tr(lang)
  const user = await getUser()
  const request = user && (await readRequest(await searchParams))

  if (!request) {
    return (
      <Notice title={t('Este permiso venció', 'This request has expired')}>
        <p>
          {t(
            'Vuelve a tu asistente y conéctalo otra vez. Si no funciona, revisa los pasos en',
            'Go back to your assistant and connect it again. If that doesn’t work, check the steps in'
          )}{' '}
          <Link
            href={localize('/conectar', lang)}
            className="underline decoration-2 underline-offset-4"
          >
            {t('Conectar un asistente', 'Connect an assistant')}
          </Link>
          .
        </p>
      </Notice>
    )
  }

  const { clientId, redirect, name } = request
  return (
    <Notice
      title={t('¿Le das acceso a tu planilla?', 'Allow access to your sheet?')}
    >
      <dl className="border-ink border-y-2">
        {[
          [
            t('Quién lo pide', 'Requested by'),
            name ?? t('Un asistente sin nombre', 'An unnamed assistant'),
          ],
          [t('Vuelve a', 'Returns to'), destination(redirect, lang)],
          ...(clientId.startsWith('https://')
            ? [
                [
                  t('Se identifica con', 'Identified by'),
                  new URL(clientId).host,
                ],
              ]
            : []),
          [t('Tu cuenta', 'Your account'), user.email],
        ].map(([term, value]) => (
          <div
            key={term}
            className="border-rule-strong grid border-b py-3 last:border-b-0 sm:grid-cols-[11rem_1fr]"
          >
            <dt className="font-semibold">{term}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6">
        {t(
          'Podrá ver tus hábitos y tus marcas, y también crear, editar, marcar y eliminar. No ve tu correo ni tu cuenta de Google.',
          'It will be able to see your habits and marks, and also create, edit, mark and delete. It can’t see your email or your Google account.'
        )}
      </p>
      <p className="mt-3">
        {t(
          'El nombre lo escribe quien pide el permiso y no lo verificamos. Si no empezaste tú esta conexión, recházala.',
          'The name is written by whoever is asking and we don’t verify it. If you didn’t start this connection, deny it.'
        )}
      </p>
      <ConsentForm />
    </Notice>
  )
}
