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
  dayCount,
  dayPlan,
  isDue,
  isPaused,
  restore,
  togglePause,
  frequencyLabel,
  parseHabitInput,
  weekCount,
  yearGraph,
  type Habit,
} from './habits'

const habit = (
  perWeek: number,
  days: string[],
  weekdays: number[] = []
): Habit => ({
  id: 'h',
  name: 'Leer',
  perWeek,
  weekdays,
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

describe('días fijos', () => {
  // Lunes, miércoles y viernes; el 28 de diciembre de 2026 es lunes.
  const lmv = (days: string[]) => habit(3, days, [0, 2, 4])
  const days = ['2026-12-23', '2026-12-25', '2026-12-28', '2026-12-30']

  it('no rompe la racha en los días que no tocan', () => {
    expect(currentStreak(lmv(days), '2026-12-31')).toBe(4)
    expect(currentStreak(lmv(days), '2027-01-01')).toBe(4)
    expect(currentStreak(lmv(days), '2027-01-02')).toBe(0)
    expect(bestStreak(lmv(days))).toBe(4)
  })

  it('una marca en otro día no suma ni rompe', () => {
    const extra = lmv([...days, '2026-12-29'])
    expect(currentStreak(extra, '2026-12-31')).toBe(4)
    expect(weekCount(extra, '2026-12-31')).toBe(2)
  })

  it('solo cuenta los hábitos que tocan', () => {
    const list = [lmv(days), habit(7, [])]
    expect(dayCount(list, '2026-12-31')).toEqual({ done: 0, total: 1 })
    expect(dayCount(list, '2026-12-30')).toEqual({ done: 1, total: 2 })
    expect(yearGraph([lmv(days)], 2026)[364].total).toBe(0)
  })

  it('se nombran como se dicen', () => {
    const label = (weekdays: number[]) =>
      frequencyLabel({ perWeek: weekdays.length, weekdays }, 'es')
    expect(label([0, 2, 4])).toBe('Lunes, miércoles y viernes')
    expect(label([0, 1, 2, 3, 4])).toBe('De lunes a viernes')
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
    expect(
      parseHabitInput({ name: '  Leer   algo ', perWeek: 3, weekdays: [] })
    ).toEqual({
      name: 'Leer algo',
      perWeek: 3,
      weekdays: [],
    })
    expect(() =>
      parseHabitInput({ name: ' ', perWeek: 3, weekdays: [] })
    ).toThrow()
    expect(() =>
      parseHabitInput({ name: 'Leer', perWeek: 8, weekdays: [] })
    ).toThrow()
  })

  it('la meta sale de los días fijos, y los siete son a diario', () => {
    const parse = (weekdays: number[]) =>
      parseHabitInput({ name: 'Leer', perWeek: 1, weekdays })
    expect(parse([4, 0, 0])).toMatchObject({ perWeek: 2, weekdays: [0, 4] })
    expect(parse([0, 1, 2, 3, 4, 5, 6])).toMatchObject({
      perWeek: 7,
      weekdays: [],
    })
    expect(() => parse([7])).toThrow()
  })
})

describe('dayPlan', () => {
  // Jueves 31 de diciembre de 2026: quedan cuatro días, contando hoy.
  const today = '2026-12-31'
  const plan = (h: Habit) => dayPlan([h], today)[0]

  it('deja por fuera los días fijos que no tocan, salvo que se hayan marcado', () => {
    expect(plan(habit(2, [], [0, 2]))).toBeUndefined()
    expect(plan(habit(2, [today], [0, 2]))).toMatchObject({
      done: true,
      pending: false,
    })
    expect(plan(habit(1, [], [3]))).toMatchObject({ pending: true })
  })

  it('con la meta de la semana cumplida, hoy es opcional', () => {
    const met = habit(2, ['2026-12-28', '2026-12-29'])
    expect(plan(met)).toMatchObject({ pending: false, done: false, week: 2 })
    expect(plan(habit(7, ['2026-12-30']))).toMatchObject({ pending: true })
  })

  it('avisa cuando ya no sobran días', () => {
    expect(plan(habit(5, ['2026-12-28']))).toMatchObject({ lastChance: true })
    expect(plan(habit(4, ['2026-12-28']))).toMatchObject({ lastChance: false })
    expect(plan(habit(6, ['2026-12-28']))).toMatchObject({ lastChance: false })
    expect(plan(habit(7, []))).toMatchObject({ lastChance: false })
  })
})

describe('pausas', () => {
  const run = (from: string, n: number) =>
    Array.from({ length: n }, (_, i) => addDays(from, i))

  it('conserva la racha durante la pausa y la sigue al reanudar', () => {
    const before = habit(7, run('2026-12-01', 10))
    const paused = togglePause(before, '2026-12-11')
    expect(isPaused(paused)).toBe(true)
    expect(currentStreak(paused, '2026-12-25')).toBe(10)
    expect(bestStreak(paused)).toBe(10)
    expect(dayPlan([paused], '2026-12-25')).toEqual([])

    const back = togglePause(paused, '2026-12-26')
    expect(back.pauses).toEqual([{ from: '2026-12-11', to: '2026-12-25' }])
    expect(currentStreak(back, '2026-12-26')).toBe(10)
    expect(isDue(back, '2026-12-26')).toBe(true)
    const more = { ...back, days: [...back.days, ...run('2026-12-26', 3)] }
    expect(currentStreak(more, '2026-12-28')).toBe(13)
    expect(bestStreak(more)).toBe(13)
  })

  it('cuenta lo que se marcó el día en que se pausó', () => {
    const h = togglePause(habit(7, run('2026-12-01', 5)), '2026-12-05')
    expect(currentStreak(h, '2026-12-20')).toBe(5)
  })

  it('reanudar el mismo día no deja rastro', () => {
    const h = habit(7, [])
    const twice = togglePause(togglePause(h, '2026-12-11'), '2026-12-11')
    expect(twice.pauses).toEqual([])
  })

  it('salta las semanas en pausa si la meta es semanal', () => {
    const h = {
      ...habit(2, ['2026-12-01', '2026-12-02', '2026-12-22', '2026-12-23']),
      pauses: [{ from: '2026-12-07', to: '2026-12-20' }],
    }
    expect(currentStreak(h, '2026-12-23')).toBe(2)
    expect(
      bestStreak({ ...h, pauses: [{ from: '2026-12-07', to: null }] })
    ).toBe(2)
    expect(currentStreak({ ...h, pauses: [] }, '2026-12-23')).toBe(1)
  })

  it('una pausa no perdona los días de antes', () => {
    const h = {
      ...habit(7, ['2026-12-01', '2026-12-10']),
      pauses: [{ from: '2026-12-05', to: '2026-12-09' }],
    }
    expect(currentStreak(h, '2026-12-10')).toBe(1)
  })
})

describe('eliminar conservando las marcas', () => {
  const run = (from: string, n: number) =>
    Array.from({ length: n }, (_, i) => addDays(from, i))
  const ended = {
    ...habit(7, run('2026-12-01', 10)),
    endedOn: '2026-12-11',
  }

  it('deja de tocar y conserva su mejor racha', () => {
    expect(isDue(ended, '2026-12-10')).toBe(true)
    expect(isDue(ended, '2026-12-11')).toBe(false)
    expect(dayPlan([ended], '2026-12-20')).toEqual([])
    expect(bestStreak(ended)).toBe(10)
    expect(bestStreak({ ...ended, ...{ perWeek: 3 } })).toBeGreaterThan(0)
  })

  it('el gráfico señala el día y no lo cuenta después', () => {
    const year = yearGraph([ended], 2026)
    const on = (day: string) => year.find((d) => d.day === day)!
    expect(on('2026-12-11').ended).toHaveLength(1)
    expect(on('2026-12-10').total).toBe(1)
    expect(on('2026-12-12')).toMatchObject({ total: 0, ended: [] })
  })

  it('al volver a llevarlo, la racha sigue', () => {
    const back = restore(ended, '2026-12-20')
    expect(back.endedOn).toBeNull()
    expect(currentStreak(back, '2026-12-20')).toBe(10)
    expect(isDue(back, '2026-12-20')).toBe(true)
    expect(restore(ended, '2026-12-11').pauses).toEqual([])
    const paused = togglePause(habit(7, []), '2026-12-05')
    expect(
      isPaused(restore({ ...paused, endedOn: '2026-12-08' }, '2026-12-20'))
    ).toBe(false)
  })
})
