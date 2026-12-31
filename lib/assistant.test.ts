import { describe, expect, it } from 'vitest'

import {
  dayRanges,
  dayReport,
  findHabit,
  habitStatus,
  readDay,
  readRange,
  yearReport,
} from './assistant'
import type { Habit } from './habits'

const habit = (id: string, name: string, perWeek = 7, days: string[] = []) =>
  ({
    id,
    name,
    perWeek,
    weekdays: [],
    startsOn: '2026-01-01',
    days,
  }) satisfies Habit

const habits = [
  habit('a', 'Leer 20 minutos', 7, ['2026-12-29', '2026-12-30', '2026-12-31']),
  habit('b', 'Practicar inglés', 3),
  habit('c', 'Leer en inglés', 2),
]

describe('buscar un hábito', () => {
  it('acepta id, nombre sin tildes y parte del nombre', () => {
    expect(findHabit(habits, 'b', 'es').id).toBe('b')
    expect(findHabit(habits, 'practicar INGLES', 'es').id).toBe('b')
    expect(findHabit(habits, '20 min', 'es').id).toBe('a')
  })

  it('no adivina cuando hay varios o ninguno', () => {
    expect(() => findHabit(habits, 'leer', 'es')).toThrow(/más de un hábito/)
    expect(() => findHabit(habits, 'nadar', 'es')).toThrow(/Los que hay/)
    expect(() => findHabit(habits, ' ', 'es')).toThrow()
    expect(() => findHabit([], 'leer', 'es')).toThrow(/vacía/)
  })
})

describe('leer fechas', () => {
  it('entiende hoy, ayer y fechas', () => {
    expect(readDay(undefined, '2027-01-01', 'es')).toBe('2027-01-01')
    expect(readDay('Ayer', '2027-01-01', 'es')).toBe('2026-12-31')
    expect(readDay('2026-05-04', '2027-01-01', 'es')).toBe('2026-05-04')
  })

  it('rechaza el futuro y lo que no es fecha', () => {
    expect(() => readDay('2027-01-02', '2027-01-01', 'es')).toThrow(
      /aún no llega/
    )
    expect(() => readDay('2026-02-30', '2027-01-01', 'es')).toThrow(
      /no es una fecha/
    )
  })

  it('limita el rango a un año', () => {
    expect(readRange(undefined, undefined, '2027-01-30', 'es').start).toBe(
      '2027-01-01'
    )
    expect(() => readRange('2025-01-01', 'hoy', '2027-01-01', 'es')).toThrow(
      /máximo/
    )
    expect(() => readRange('hoy', 'ayer', '2027-01-01', 'es')).toThrow(
      /anterior/
    )
  })
})

describe('reportes', () => {
  it('junta los días seguidos', () => {
    expect(dayRanges(['2027-01-01', '2026-12-31', '2026-12-29'], 'es')).toBe(
      '2026-12-29, 2026-12-31 a 2027-01-01'
    )
  })

  it('mira un día pasado sin contar lo que vino después', () => {
    expect(habitStatus(habits[0], '2026-12-30', 'es')).toMatchObject({
      done: true,
      streak: '2 días',
    })
  })

  it('resume el día y el año', () => {
    const { text, data } = dayReport(habits, '2026-12-31', '2026-12-31', 'es')
    expect(text).toContain('jueves 31 de diciembre de 2026, hoy')
    expect(text).toContain('[x] Leer 20 minutos · semana 3 de 7')
    expect(data).toMatchObject({ done: 1, total: 3 })
    expect(
      yearReport(habits, 2026, '2026-12-31', 'es').data.habits[0]
    ).toMatchObject({ daysInYear: 3, bestStreak: '3 días' })
  })
})

describe('respuestas en inglés', () => {
  it('usa los textos, las fechas y los plurales del idioma', () => {
    const { text } = dayReport(habits, '2026-12-31', '2026-12-31', 'en')
    expect(text).toContain('Thursday, December 31, 2026, today')
    expect(text).toContain('streak 3 days')
    expect(text).not.toMatch(/racha|semana|marcados/)
    expect(() => readDay('2027-01-02', '2027-01-01', 'en')).toThrow(
      /hasn’t come yet/
    )
  })
})
