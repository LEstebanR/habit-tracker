import { describe, expect, it } from 'vitest'

import {
  addDays,
  isDay,
  monthDays,
  startOfWeek,
  todayIn,
  weekday,
} from './dates'
import {
  bestStreak,
  currentStreak,
  parseHabitInput,
  yearGraph,
  type Habit,
} from './habits'

const habit = (perWeek: number, days: string[]): Habit => ({
  id: 'h',
  name: 'Leer',
  perWeek,
  startsOn: '2026-01-01',
  days,
})

describe('días', () => {
  it('cruza el cambio de año', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(startOfWeek('2027-01-01')).toBe('2026-12-28')
    expect(weekday('2027-01-03')).toBe(6)
  })

  it('usa el día local y no el de UTC', () => {
    const now = new Date('2027-01-01T03:00:00Z')
    expect(todayIn('America/Bogota', now)).toBe('2026-12-31')
    expect(todayIn('UTC', now)).toBe('2027-01-01')
  })

  it('rechaza fechas que no existen', () => {
    expect(isDay('2027-02-28')).toBe(true)
    expect(isDay('2027-02-29')).toBe(false)
    expect(isDay('2027-13-01')).toBe(false)
    expect(isDay('ayer')).toBe(false)
    expect(monthDays(2028, 1)).toHaveLength(29)
  })
})

describe('racha diaria', () => {
  const days = ['2026-12-29', '2026-12-30', '2026-12-31']

  it('sigue viva si hoy aún no se marca', () => {
    expect(currentStreak(habit(7, days), '2027-01-01')).toBe(3)
    expect(currentStreak(habit(7, [...days, '2027-01-01']), '2027-01-01')).toBe(
      4
    )
  })

  it('se rompe al pasar un día completo sin marcar', () => {
    expect(currentStreak(habit(7, days), '2027-01-02')).toBe(0)
  })

  it('encuentra la mejor, sin importar el orden', () => {
    expect(bestStreak(habit(7, ['2026-05-01', ...days].reverse()))).toBe(3)
    expect(bestStreak(habit(7, []))).toBe(0)
  })
})

describe('racha semanal', () => {
  const twoWeeks = ['2026-12-15', '2026-12-17', '2026-12-22', '2026-12-26']

  it('cuenta semanas con la meta cumplida', () => {
    expect(currentStreak(habit(2, twoWeeks), '2026-12-29')).toBe(2)
    expect(bestStreak(habit(2, twoWeeks))).toBe(2)
  })

  it('suma la semana en curso cuando llega a la meta', () => {
    const days = [...twoWeeks, '2026-12-28', '2027-01-01']
    expect(currentStreak(habit(2, days), '2027-01-01')).toBe(3)
  })

  it('se rompe con una semana incompleta', () => {
    expect(currentStreak(habit(3, twoWeeks), '2026-12-29')).toBe(0)
  })
})

describe('gráfico del año', () => {
  it('ubica los días por semana y fila', () => {
    const graph = yearGraph([], 2027)
    expect(graph).toHaveLength(365)
    expect(graph[0]).toMatchObject({ day: '2027-01-01', column: 0, row: 4 })
    expect(graph[3]).toMatchObject({ day: '2027-01-04', column: 1, row: 0 })
  })

  it('calcula el nivel sobre los hábitos vigentes ese día', () => {
    const a = {
      ...habit(7, ['2027-01-05', '2027-01-06']),
      startsOn: '2027-01-01',
    }
    const b = { ...habit(7, ['2027-01-06']), startsOn: '2027-01-06' }
    const graph = yearGraph([a, b], 2027)
    expect(graph[3].level).toBe(0)
    expect(graph[4]).toMatchObject({ done: 1, total: 1, level: 4 })
    expect(graph[5]).toMatchObject({ done: 2, total: 2, level: 4 })
    expect(yearGraph([a, { ...b, days: [] }], 2027)[5].level).toBe(2)
  })
})

describe('validación', () => {
  it('limpia el nombre y limita la frecuencia', () => {
    expect(parseHabitInput({ name: '  Leer   algo ', perWeek: 3 })).toEqual({
      name: 'Leer algo',
      perWeek: 3,
    })
    expect(() => parseHabitInput({ name: ' ', perWeek: 3 })).toThrow()
    expect(() => parseHabitInput({ name: 'Leer', perWeek: 8 })).toThrow()
  })
})
