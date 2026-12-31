import { timingSafeEqual } from 'node:crypto'

import { LANGS } from '@/lib/i18n'
import { sendReminders } from '@/lib/reminders'
import { absolute } from '@/lib/site'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/** La llama Vercel cada hora (vercel.json). */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  const given = Buffer.from(request.headers.get('authorization') ?? '')
  const wanted = Buffer.from(`Bearer ${secret}`)
  if (
    !secret ||
    given.length !== wanted.length ||
    !timingSafeEqual(given, wanted)
  ) {
    return new Response('No autorizado', { status: 401 })
  }
  const result = await sendReminders()
  // Una visita renueva la fecha de estas páginas aunque nadie las abra.
  await Promise.allSettled(
    LANGS.flatMap((lang) => [`/${lang}`, `/${lang}/demo`]).map((path) =>
      fetch(absolute(path), { signal: AbortSignal.timeout(10_000) })
    )
  )
  return Response.json(result)
}
