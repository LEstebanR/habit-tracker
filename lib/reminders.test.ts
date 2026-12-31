import { describe, expect, it } from 'vitest'

import { hourIn, isTime, readSubscription, reminderText } from './reminders'
import type { Habit } from './habits'

const habit = (name: string, more: Partial<Habit> = {}): Habit => ({
  id: name,
  name,
  perWeek: 7,
  weekdays: [],
  startsOn: '2026-01-01',
  days: [],
  ...more,
})
const today = '2026-12-31'

describe('recordatorio', () => {
  it('nombra lo que falta y calla si no falta nada', () => {
    const list = ['Leer', 'Correr', 'Nadar', 'Meditar'].map((n) => habit(n))
    const body = (n: number, lang: 'es' | 'en' = 'es') =>
      reminderText(list.slice(0, n), today, lang)?.body
    expect(body(1)).toBe('Te falta Leer.')
    expect(body(2)).toBe('Te faltan Leer y Correr.')
    expect(body(4)).toBe('Te faltan Leer, Correr y 2 más.')
    expect(body(4, 'en')).toBe('Still to do: Leer, Correr and 2 more.')
    expect(body(0)).toBeUndefined()
    const quiet = [
      habit('hecho', { days: [today] }),
      habit('en pausa', { pauses: [{ from: '2026-12-01', to: null }] }),
      habit('otro día', { perWeek: 1, weekdays: [0] }),
      habit('meta cumplida', { perWeek: 1, days: ['2026-12-28'] }),
    ]
    expect(reminderText(quiet, today, 'es')).toBeNull()
  })

  it('usa la hora de la persona', () => {
    const now = new Date('2027-01-01T01:05:00Z')
    expect(hourIn('America/Bogota', now)).toBe(20)
    expect(hourIn('Europe/Madrid', now)).toBe(2)
    expect(hourIn('UTC', new Date('2027-01-01T00:05:00Z'))).toBe(0)
    expect([19, 20, 22, 23].map((h) => isTime(20, h))).toEqual([
      false,
      true,
      true,
      false,
    ])
  })

  it('solo acepta servicios de notificaciones conocidos', () => {
    const keys = { p256dh: 'a', auth: 'b' }
    const ok = (endpoint: string) => () => readSubscription({ endpoint, keys })
    expect(ok('https://fcm.googleapis.com/fcm/send/x')).not.toThrow()
    expect(ok('https://web.push.apple.com/x')).not.toThrow()
    expect(ok('https://updates.push.services.mozilla.com/x')).not.toThrow()
    for (const bad of [
      'http://fcm.googleapis.com/x',
      'https://localhost/x',
      'https://fcm.googleapis.com.malo.com/x',
      'https://fcm.googleapis.com:8443/x',
      'https://169.254.169.254/x',
    ]) {
      expect(ok(bad)).toThrow()
    }
  })
})
