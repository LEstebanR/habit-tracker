import { sendNotification } from 'web-push'

import { toDate, todayIn, type Day } from './dates'
import { dayPlan, isPaused, type Habit } from './habits'
import { asLang, tr, type Lang } from './i18n'
import { prisma } from './prisma'
import { siteName } from './site'
import { getPlanner } from './store'

/** Tras estas horas ya no se avisa: un envío atrasado no debe sonar de noche. */
const GRACE = 2

export const hourIn = (timeZone: string, now = new Date()) =>
  Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(now)
  )

export const isTime = (reminderHour: number, hour: number) =>
  hour >= reminderHour && hour <= reminderHour + GRACE

/** El aviso del día, o nada si ya no falta ningún hábito. */
export function reminderText(habits: Habit[], today: Day, lang: Lang) {
  const t = tr(lang)
  const names = dayPlan(
    habits.filter((h) => !isPaused(h)),
    today
  )
    .filter((item) => item.pending)
    .map(({ habit }) => habit.name)
  if (!names.length) return null
  const [first, second] = names
  const rest = names.length - 2
  return {
    title: siteName(lang),
    body:
      names.length === 1
        ? t(`Te falta ${first}.`, `One left: ${first}.`)
        : `${t('Te faltan', 'Still to do:')} ${first}${
            rest > 0
              ? t(`, ${second} y ${rest} más.`, `, ${second} and ${rest} more.`)
              : t(` y ${second}.`, ` and ${second}.`)
          }`,
    url: `/${lang}`,
  }
}

/** Dispositivos por persona: al pasarse salen los más antiguos. */
const MAX_DEVICES = 10

/** Los servicios de los navegadores. Sin esto, el servidor escribiría a cualquier dirección. */
const PUSH_HOSTS =
  /^(fcm\.googleapis\.com|web\.push\.apple\.com|([\w-]+\.)*push\.services\.mozilla\.com|([\w-]+\.)*notify\.windows\.com)$/

export function readSubscription(value: PushSubscriptionJSON) {
  const { endpoint, keys } = value
  const url = new URL(String(endpoint))
  if (
    url.protocol !== 'https:' ||
    url.port ||
    !PUSH_HOSTS.test(url.hostname) ||
    url.href.length > 2000 ||
    typeof keys?.p256dh !== 'string' ||
    typeof keys.auth !== 'string' ||
    keys.p256dh.length > 200 ||
    keys.auth.length > 100
  ) {
    throw new Error('Suscripción no válida')
  }
  return { endpoint: url.href, p256dh: keys.p256dh, auth: keys.auth }
}

export async function saveReminder(
  userId: string,
  hour: number | null,
  subscription?: PushSubscriptionJSON
) {
  if (hour === null) {
    await prisma.$transaction([
      prisma.pushSubscription.deleteMany({ where: { userId } }),
      prisma.user.update({
        where: { id: userId },
        data: { reminderHour: null },
      }),
    ])
    return
  }
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new Error('Hora no válida')
  }
  if (subscription) {
    const { endpoint, ...keys } = readSubscription(subscription)
    await prisma.pushSubscription.upsert({
      where: { endpoint },
      create: { endpoint, ...keys, userId },
      update: { ...keys, userId },
    })
    const extra = await prisma.pushSubscription.findMany({
      where: { userId, endpoint: { not: endpoint } },
      orderBy: { createdAt: 'desc' },
      skip: MAX_DEVICES - 1,
      select: { endpoint: true },
    })
    if (extra.length) {
      await prisma.pushSubscription.deleteMany({
        where: { endpoint: { in: extra.map((e) => e.endpoint) } },
      })
    }
  }
  const { timeZone, today } = await getPlanner(userId)
  // Si la hora ya pasó, el primer aviso es mañana.
  const late = timeZone && hourIn(timeZone) >= hour
  await prisma.user.update({
    where: { id: userId },
    data: { reminderHour: hour, remindedOn: late ? toDate(today) : null },
  })
}

async function remind(userId: string, now: Date) {
  const { habits, timeZone, lang } = await getPlanner(userId)
  const today = todayIn(timeZone!, now)
  // Quien logra anotar el día es el único que envía, aunque la tarea se repita.
  const { count } = await prisma.user.updateMany({
    where: {
      id: userId,
      OR: [{ remindedOn: null }, { remindedOn: { lt: toDate(today) } }],
    },
    data: { remindedOn: toDate(today) },
  })
  const message = count && reminderText(habits, today, asLang(lang))
  if (!message) return 0

  const devices = await prisma.pushSubscription.findMany({ where: { userId } })
  const sent = await Promise.all(
    devices.map(async ({ endpoint, p256dh, auth }) => {
      try {
        await sendNotification(
          { endpoint, keys: { p256dh, auth } },
          JSON.stringify(message),
          {
            TTL: 3 * 3600,
            timeout: 10_000,
            topic: 'hoy',
            vapidDetails: {
              subject: 'https://www.lesteban.dev',
              publicKey: process.env.VAPID_PUBLIC_KEY!,
              privateKey: process.env.VAPID_PRIVATE_KEY!,
            },
          }
        )
        return 1
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode
        // El navegador retiró el permiso o ya no existe.
        if (status === 404 || status === 410) {
          await prisma.pushSubscription.deleteMany({ where: { endpoint } })
        } else console.error('[recordatorio]', status ?? error)
        return 0
      }
    })
  )
  return sent.reduce<number>((a, b) => a + b, 0)
}

/** Una pasada: avisa a quienes eligieron esta hora y les falta algo. */
export async function sendReminders(now = new Date()) {
  const users = await prisma.user.findMany({
    where: {
      reminderHour: { not: null },
      timeZone: { not: null },
      pushSubscriptions: { some: {} },
    },
    select: { id: true, timeZone: true, reminderHour: true, remindedOn: true },
  })
  const due = users.filter(
    (u) =>
      isTime(u.reminderHour!, hourIn(u.timeZone!, now)) &&
      !(u.remindedOn && u.remindedOn >= toDate(todayIn(u.timeZone!, now)))
  )
  let sent = 0
  for (let i = 0; i < due.length; i += 10) {
    const batch = await Promise.allSettled(
      due.slice(i, i + 10).map((u) => remind(u.id, now))
    )
    for (const result of batch) {
      if (result.status === 'fulfilled') sent += result.value
      else console.error('[recordatorio]', result.reason)
    }
  }
  return { due: due.length, sent }
}
