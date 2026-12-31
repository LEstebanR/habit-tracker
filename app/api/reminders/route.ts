import { timingSafeEqual } from 'node:crypto'

import { sendReminders } from '@/lib/reminders'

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
  return Response.json(await sendReminders())
}
