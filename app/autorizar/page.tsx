import { verifyOAuthQueryParams } from '@better-auth/oauth-provider'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'

import { ConsentForm } from '@/components/consent-form'
import { Notice } from '@/components/notice'
import { auth, getUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Dar permiso',
  robots: { index: false },
  referrer: 'no-referrer',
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
function destination(redirect: string) {
  const url = new URL(redirect)
  if (['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    return 'una aplicación en este dispositivo'
  }
  return url.protocol === 'https:' ? url.host : redirect
}

export default async function Authorize({
  searchParams,
}: {
  searchParams: Search
}) {
  const user = await getUser()
  const request = user && (await readRequest(await searchParams))

  if (!request) {
    return (
      <Notice title="Este permiso venció">
        <p>
          Vuelve a tu asistente y conéctalo otra vez. Si no funciona, revisa los
          pasos en{' '}
          <Link
            href="/conectar"
            className="underline decoration-2 underline-offset-4"
          >
            Conectar un asistente
          </Link>
          .
        </p>
      </Notice>
    )
  }

  const { clientId, redirect, name } = request
  return (
    <Notice title="¿Le das acceso a tu planilla?">
      <dl className="border-ink border-y-2">
        {[
          ['Quién lo pide', name ?? 'Un asistente sin nombre'],
          ['Vuelve a', destination(redirect)],
          ...(clientId.startsWith('https://')
            ? [['Se identifica con', new URL(clientId).host]]
            : []),
          ['Tu cuenta', user.email],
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
        Podrá ver tus hábitos y tus marcas, y también crear, editar, marcar y
        eliminar. No ve tu correo ni tu cuenta de Google.
      </p>
      <p className="mt-3">
        El nombre lo escribe quien pide el permiso y no lo verificamos. Si no
        empezaste tú esta conexión, recházala.
      </p>
      <ConsentForm />
    </Notice>
  )
}
