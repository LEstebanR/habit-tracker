'use client'

import { useState } from 'react'

import { INITIALS, monthDays, MONTHS, parts, weekday } from '@/lib/dates'

import { Checkbox } from './checkbox'
import { useLang, useT } from './lang'
import { Select } from './select'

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
  const lang = useLang()
  const t = useT()
  const days = monthDays(year, month)
  const weekend = (day: string) => (weekday(day) > 4 ? 'bg-shade' : '')

  return (
    <div className="print-page overflow-x-auto p-4 sm:p-6">
      <p className="font-display text-4xl leading-none font-bold first-letter:uppercase">
        {MONTHS[lang][month]}{' '}
        <span className="text-ink-soft font-normal">{year}</span>
      </p>
      <table className="border-ink mt-4 w-full min-w-[56rem] table-fixed border-collapse border-y-2">
        <thead>
          <tr>
            <th scope="col" className="w-48 text-left font-normal">
              {t('Hábito', 'Habit')}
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
                  {INITIALS[lang][weekday(day)]}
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
                  aria-label={`${t('Hábito', 'Habit')} ${row + 1}, ${MONTHS[lang][month]}`}
                  value={name}
                  maxLength={60}
                  onChange={(event) => onName(row, event.target.value)}
                  className="hover:bg-shade h-10 w-full bg-transparent pr-2 transition-colors duration-150 print:hover:bg-transparent"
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
  const lang = useLang()
  const t = useT()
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
        <label>
          <span className="field-label">{t('Mes', 'Month')}</span>
          <Select
            className="min-w-56"
            value={month}
            onChange={(event) => setMonth(Number(event.target.value))}
          >
            {MONTHS[lang].map((name, i) => (
              <option key={name} value={i}>
                {name[0].toUpperCase() + name.slice(1)} {year}
              </option>
            ))}
          </Select>
        </label>
        <Checkbox
          checked={whole}
          onChange={(event) => setWhole(event.target.checked)}
        >
          {t('Imprimir los doce meses', 'Print all twelve months')}
        </Checkbox>
        <button
          type="button"
          className="btn-primary sm:ml-auto"
          onClick={() => window.print()}
        >
          {t('Imprimir o guardar en PDF', 'Print or save as PDF')}
        </button>
      </div>
      <div className="bg-sheet">
        {MONTHS[lang].map((name, i) => {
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
