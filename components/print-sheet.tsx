'use client'

import { useState } from 'react'

import { monthDays, MONTHS, parts, weekday, WEEKDAYS } from '@/lib/dates'

const ROWS = 10

function Sheet({
  year,
  month,
  names,
  onName,
}: {
  year: number
  month: number
  names: string[]
  onName: (row: number, name: string) => void
}) {
  const days = monthDays(year, month)
  const weekend = (day: string) => (weekday(day) > 4 ? 'bg-shade' : '')

  return (
    <div className="print-page overflow-x-auto p-4 sm:p-6">
      <p className="font-display text-4xl leading-none font-bold first-letter:uppercase">
        {MONTHS[month]}{' '}
        <span className="text-ink-soft font-normal">{year}</span>
      </p>
      <table className="border-ink mt-4 w-full min-w-[56rem] table-fixed border-collapse border-y-2">
        <thead>
          <tr>
            <th scope="col" className="w-48 text-left font-normal">
              Hábito
            </th>
            {days.map((day) => (
              <th
                key={day}
                scope="col"
                className={`border-rule-strong border-l py-1 leading-none ${weekend(day)}`}
              >
                <span
                  aria-hidden="true"
                  className="text-ink-soft block text-xs font-normal"
                >
                  {weekday(day) === 2
                    ? 'X'
                    : WEEKDAYS[weekday(day)][0].toUpperCase()}
                </span>
                <span className="font-display text-lg">{parts(day).date}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {names.map((name, row) => (
            <tr key={row} className="border-rule-strong h-10 border-t">
              <td>
                <input
                  aria-label={`Hábito ${row + 1}, ${MONTHS[month]}`}
                  value={name}
                  maxLength={60}
                  onChange={(event) => onName(row, event.target.value)}
                  className="h-10 w-full bg-transparent pr-2"
                />
              </td>
              {days.map((day) => (
                <td
                  key={day}
                  className={`border-rule-strong border-l ${weekend(day)}`}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Planilla en papel: se escriben los hábitos y se imprime un mes o el año. */
export function PrintSheet({ year }: { year: number }) {
  const [month, setMonth] = useState(0)
  const [names, setNames] = useState<string[]>(() => Array(ROWS).fill(''))
  const [whole, setWhole] = useState(false)

  const onName = (row: number, name: string) =>
    setNames((list) => list.map((old, i) => (i === row ? name : old)))

  return (
    <div className="print-area theme-light">
      {/* Solo esta página se imprime horizontal. */}
      <style>{`@page { size: landscape; margin: 10mm }`}</style>
      <div className="bg-highlight flex flex-wrap items-end gap-4 p-4 sm:px-6 print:hidden">
        <label className="font-semibold">
          Mes
          <select
            className="field mt-1 min-w-44 font-normal"
            value={month}
            onChange={(event) => setMonth(Number(event.target.value))}
          >
            {MONTHS.map((name, i) => (
              <option key={name} value={i}>
                {name[0].toUpperCase() + name.slice(1)} {year}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            className="accent-ink size-5"
            checked={whole}
            onChange={(event) => setWhole(event.target.checked)}
          />
          Imprimir los doce meses
        </label>
        <button
          type="button"
          className="btn-primary sm:ml-auto"
          onClick={() => window.print()}
        >
          Imprimir o guardar en PDF
        </button>
      </div>
      <div className="bg-sheet">
        {MONTHS.map((name, i) => {
          const onScreen = i === month
          if (!onScreen && !whole) return null
          return (
            <div key={name} className={onScreen ? '' : 'hidden print:block'}>
              <Sheet year={year} month={i} names={names} onName={onName} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
