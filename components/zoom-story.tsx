'use client'

import { useEffect, useRef, useState } from 'react'

import {
  MONTHS,
  parts,
  startOfWeek,
  diffDays,
  weekday,
  WEEKDAYS,
  makeDay,
} from '@/lib/dates'
import { sampleNames } from '@/lib/demo'
import type { GraphDay } from '@/lib/habits'
import { watchTheme } from '@/lib/preferences'

import { useLang, useT } from './lang'
import { Mark, STROKES, strokeFor } from './mark'

const MONTH_W = 8.8
const MONTH_H = 8.8

type Camera = { x: number; y: number; size: number }

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const span = (n: number, from: number, to: number) =>
  clamp((n - from) / (to - from))
const smooth = (n: number) => n * n * (3 - 2 * n)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Zoom con punto fijo: la escala cambia parejo y el encuadre no se desvía. */
function zoom(a: Camera, b: Camera, t: number): Camera {
  const size = Math.exp(mix(Math.log(a.size), Math.log(b.size), t))
  const k = (1 / size - 1 / b.size) / (1 / a.size - 1 / b.size)
  return { x: mix(b.x, a.x, k), y: mix(b.y, a.y, k), size }
}

/**
 * El scroll aleja la cámara: una equis, su mes, los doce meses, y al final cada
 * día vuela a su lugar en el gráfico del año.
 */
export function ZoomStory({ days }: { days: GraphDay[] }) {
  const lang = useLang()
  const t = useT()
  const steps = [
    {
      title: t('Un día', 'One day'),
      text: t(
        'Marcas lo que hiciste y sigues con lo tuyo.',
        'Mark what you did and get on with your day.'
      ),
    },
    {
      title: t('Un mes', 'One month'),
      text: t(
        'Ya se ve el ritmo. También los huecos.',
        'You can see the rhythm. The gaps, too.'
      ),
    },
    {
      title: t('Doce meses', 'Twelve months'),
      text: t(
        'Ves qué meses fluyeron y cuáles costaron.',
        'See which months flowed and which were hard.'
      ),
    },
    {
      title: t('Un año', 'One year'),
      text: t(
        'Un cuadro por día. Más intenso, más hábitos cumplidos.',
        'One square per day. The stronger the color, the more habits you kept.'
      ),
    },
  ]
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const frameBox = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [step, setStep] = useState(0)
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    const root = section.current
    const board = canvas.current
    const ctx = board?.getContext('2d')
    const box = frameBox.current
    const items = list.current?.parentElement
    if (!root || !board || !ctx || !box || !items) return

    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const paths = STROKES.map((pair) => pair.map((d) => new Path2D(d)))
    let width = 0
    let height = 0
    let full = 0
    let listEnd = 0
    let listRight = 0
    let colors: Record<string, string> = {}
    let font = ''
    let frame = 0
    let shown: number | null = null

    // El canvas no entiende var(): se resuelve cada token con su propio color.
    const readColors = () => {
      const read = (name: string) => {
        board.style.color = `var(--${name})`
        return getComputedStyle(board).color
      }
      colors = Object.fromEntries(
        ['sheet', 'rule', 'ink-soft', 'highlight', 'on-highlight'].map((n) => [
          n,
          read(n),
        ])
      )
      for (let i = 0; i < 5; i++) colors[i] = read(`level-${i}`)
      font = getComputedStyle(root.querySelector('h2')!).fontFamily
    }

    // El encuadre usa la altura con la barra del navegador a la vista y el canvas
    // la altura sin ella: ninguna cambia mientras se hace scroll en el celular.
    const measure = () => {
      width = board.clientWidth
      full = board.clientHeight
      height = box.clientHeight
      listEnd = items.offsetTop + items.offsetHeight
      listRight = items.offsetLeft + items.offsetWidth
      const ratio = Math.min(devicePixelRatio, 2)
      const w = Math.round(width * ratio)
      const h = Math.round(full * ratio)
      // Asignar el tamaño borra el canvas, aunque sea el mismo.
      if (board.width !== w || board.height !== h) {
        board.width = w
        board.height = h
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    /** -1 a 0 mientras la sección entra; 0 a 1 mientras está fija. */
    const progress = () => {
      if (still.matches) return 1
      const { top, height: tall } = root.getBoundingClientRect()
      return top > 0 ? -Math.min(1, top / full) : clamp(-top / (tall - full))
    }

    const cross = (
      day: string,
      x: number,
      y: number,
      size: number,
      drawn: number,
      alpha: number
    ) => {
      const pair = paths[strokeFor(day)]
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.translate(x, y)
      ctx.scale(size / 24, size / 24)
      ctx.lineCap = 'round'
      pair.forEach((path, i) => {
        const part = span(drawn, i * 0.5, i * 0.5 + 0.5)
        if (!part) return
        ctx.lineWidth = i ? 2.6 : 3
        ctx.setLineDash(part < 1 ? [part * 21, 60] : [])
        ctx.stroke(path)
      })
      ctx.restore()
    }

    const draw = (p: number) => {
      const wide = width >= 900
      const columns = wide ? 4 : 3
      const rows = 12 / columns
      const area = wide
        ? { x: width * 0.38, y: 72, w: width * 0.58, h: height - 112 }
        : { x: 20, y: height * 0.36, w: width - 40, h: height * 0.6 }

      const place = (d: GraphDay) => {
        const { year, month } = parts(d.day)
        const first = startOfWeek(makeDay(year, month, 1))
        return {
          month,
          x: (month % columns) * MONTH_W + weekday(d.day),
          y:
            Math.floor(month / columns) * MONTH_H +
            1.3 +
            Math.floor(diffDays(d.day, first) / 7),
        }
      }

      // Un mes del centro, para que al alejarse queden vecinos a los lados.
      const center = wide ? 5 : 4
      const focusIndex = days.findIndex(
        (d) =>
          parts(d.day).month === center && parts(d.day).date > 9 && d.level > 3
      )
      const focus = days[focusIndex]
      const at = place(focus)

      // El día comparte pantalla con su lista: en el celular va debajo de ella.
      const stage = wide
        ? area
        : { ...area, y: listEnd + 28, h: height - listEnd - 52 }
      const close: Camera = {
        x: at.x + 0.5,
        y: at.y + 0.5,
        size: Math.min(stage.w, stage.h) * (wide ? 0.86 : 0.96),
      }
      const month: Camera = {
        x: (center % columns) * MONTH_W + 3.5,
        y: Math.floor(center / columns) * MONTH_H + 3.6,
        size: Math.min(area.w / 9, area.h / 9),
      }
      const all: Camera = {
        x: (columns * MONTH_W - 1.8) / 2,
        y: (rows * MONTH_H - 1.5) / 2,
        size: Math.min(
          area.w / (columns * MONTH_W - 0.6),
          area.h / (rows * MONTH_H - 0.4)
        ),
      }

      const toMonth = smooth(span(p, 0.08, 0.32))
      const toAll = smooth(span(p, 0.42, 0.62))
      const toGraph = span(p, 0.68, 0.94)
      const camera = toAll
        ? zoom(month, all, toAll)
        : zoom(close, month, toMonth)
      const { size } = camera
      const originX = area.x + area.w / 2 - camera.x * size
      const middle = mix(stage.y + stage.h / 2, area.y + area.h / 2, toMonth)
      const originY = middle - camera.y * size

      // Gráfico final, a todo el ancho del contenido.
      const margin = wide ? Math.max(32, (width - 1280) / 2) : 16
      // En el celular el año va en dos semestres para que los cuadros respiren.
      const across = wide ? 53 : 27
      const pitch = (width - margin * 2) / across
      const box = pitch * (wide ? 0.86 : 0.82)
      const graphY = wide ? height * 0.54 : height * 0.42
      const spot = (column: number, row: number) => ({
        x: margin + (column % across) * pitch,
        y:
          graphY + Math.floor(column / across) * (7 * pitch + 44) + row * pitch,
      })

      ctx.clearRect(0, 0, width, full)

      // Papel de cada mes
      // Los meses vecinos entran al alejarse, para no cruzarse con el texto.
      const others = span(toAll, 0.05, 0.6)
      if (toGraph < 1) {
        for (let m = 0; m < 12; m++) {
          const left = clamp(1 - (toGraph * 1.3 - (m / 12) * 0.9) * 5)
          const paper = left * (m === center ? 1 : others)
          if (!paper) continue
          const x = originX + (m % columns) * MONTH_W * size
          const y = originY + Math.floor(m / columns) * MONTH_H * size
          const pad = 0.45 * size
          const w = 7 * size + pad * 2
          const h = 7.3 * size + pad * 2
          if (x > width || y > full || x + w < 0 || y + h < 0) continue
          ctx.save()
          ctx.globalAlpha = paper
          ctx.shadowColor = 'rgb(10 25 50 / 0.2)'
          ctx.shadowBlur = Math.min(40, size)
          ctx.shadowOffsetY = Math.min(18, size * 0.4)
          ctx.fillStyle = colors.sheet
          ctx.fillRect(x - pad, y - pad, w, h)
          ctx.restore()
          ctx.save()
          ctx.globalAlpha = paper
          ctx.fillStyle = colors['ink-soft']
          ctx.font = `700 ${size * 1.05}px ${font}`
          ctx.textBaseline = 'alphabetic'
          const name = MONTHS[lang][m]
          ctx.fillText(
            name[0].toUpperCase() + name.slice(1),
            x,
            y + 0.82 * size
          )
          ctx.restore()
        }
      }

      days.forEach((d, i) => {
        const cell = place(d)
        // Salen en fila, del primer día al último.
        const t = smooth(clamp(toGraph * 4.5 - (i / days.length) * 3.5))
        const lift = Math.sin(t * Math.PI) * -height * 0.09
        const end = spot(d.column, d.row)
        const x = mix(originX + cell.x * size, end.x, t)
        const y = mix(originY + cell.y * size, end.y, t) + lift
        const s = mix(size, box, t)
        if (x > width || y > full || x + s < 0 || y + s < 0) return
        const shownCell = cell.month === center ? 1 : others

        if (t < 1) {
          ctx.globalAlpha = (1 - t) * shownCell
          if (i === focusIndex) {
            ctx.fillStyle = colors.highlight
            ctx.fillRect(x, y, s, s)
          }
          ctx.strokeStyle = colors.rule
          ctx.lineWidth = 1
          ctx.strokeRect(x, y, s, s)
        }
        if (t > 0) {
          ctx.globalAlpha = t
          ctx.fillStyle = colors[d.level]
          ctx.beginPath()
          ctx.roundRect(x, y, s, s, Math.min(2, s / 5))
          ctx.fill()
        }
        // Número del día, mientras la casilla sea grande para leerlo.
        const legible = span(size, 46, 70) * (1 - t) * shownCell
        if (legible) {
          const lead = i === focusIndex
          ctx.save()
          ctx.globalAlpha = legible
          ctx.fillStyle = colors[lead ? 'on-highlight' : 'ink-soft']
          ctx.font = `700 ${s * 0.2}px ${font}`
          ctx.fillText(String(parts(d.day).date), x + s * 0.06, y + s * 0.2)
          if (lead && toMonth < 1) {
            ctx.globalAlpha = 1 - span(toMonth, 0, 0.5)
            ctx.textAlign = 'right'
            ctx.font = `700 ${s * 0.1}px ${font}`
            const name = WEEKDAYS[lang][weekday(d.day)]
            ctx.fillText(
              name[0].toUpperCase() + name.slice(1),
              x + s * 0.94,
              y + s * 0.13
            )
          }
          ctx.restore()
        }
        if (d.level && t < 1) {
          // Las equis aparecen desde la primera hacia afuera.
          const far = Math.abs(i - focusIndex)
          const drawn =
            i === focusIndex
              ? span(p, -0.45, -0.02)
              : cell.month === center
                ? clamp(toMonth * 2.2 - far / 22)
                : clamp(toAll * 2.4 - far / 190)
          if (drawn > 0) {
            ctx.strokeStyle =
              colors[i === focusIndex ? 'on-highlight' : d.level]
            const inset = s * 0.1
            cross(
              d.day,
              x + inset,
              y + inset,
              s - inset * 2,
              drawn,
              (1 - t) * shownCell
            )
          }
        }
      })
      ctx.globalAlpha = 1

      // De cerca, la hoja se desvanece bajo el título.
      const wash = 1 - span(toMonth, 0.8, 1)
      if (wash > 0) {
        const edge = wide
          ? ctx.createLinearGradient(listRight + 8, 0, listRight + 110, 0)
          : ctx.createLinearGradient(0, listEnd + 4, 0, listEnd + 24)
        edge.addColorStop(0, `rgb(0 0 0 / ${wash})`)
        edge.addColorStop(1, 'rgb(0 0 0 / 0)')
        ctx.save()
        ctx.globalCompositeOperation = 'destination-out'
        ctx.fillStyle = edge
        ctx.fillRect(0, 0, width, full)
        ctx.restore()
      }

      const labels = span(p, 0.93, 0.99)
      if (labels) {
        ctx.save()
        ctx.globalAlpha = labels
        ctx.fillStyle = colors['ink-soft']
        ctx.font = `${wide ? 14 : 12}px ${getComputedStyle(document.body).fontFamily}`
        for (let m = 0; m < 12; m++) {
          const first = days.find((d) => parts(d.day).month === m)!
          const column = first.column + (first.row ? 1 : 0)
          const { x, y } = spot(column, 0)
          ctx.fillText(MONTHS[lang][m].slice(0, 3), x, y - 10)
        }
        ctx.restore()
      }

      if (p > -0.35) setEntered(true)
      setStep(p < 0.17 ? 0 : p < 0.5 ? 1 : p < 0.8 ? 2 : 3)
    }

    const tick = () => {
      const goal = progress()
      const from = shown ?? goal
      const gap = goal - from
      const settled = Math.abs(gap) < 0.0004 || still.matches
      shown = settled ? goal : from + gap * 0.16
      draw(shown)
      frame = settled ? 0 : requestAnimationFrame(tick)
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const reset = () => {
      readColors()
      measure()
      // En el mismo cuadro: si se espera al siguiente, se ve un parpadeo.
      shown ??= progress()
      draw(shown)
      wake()
    }

    reset()
    void document.fonts.ready.then(reset)
    const observer = new ResizeObserver(reset)
    observer.observe(board)
    addEventListener('scroll', wake, { passive: true })
    const unwatchTheme = watchTheme(reset)
    still.addEventListener('change', reset)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      removeEventListener('scroll', wake)
      unwatchTheme()
      still.removeEventListener('change', reset)
    }
  }, [days, lang])

  return (
    <section
      ref={section}
      aria-label={t('De un día a un año', 'From one day to one year')}
      className="relative h-[520vh] motion-reduce:h-lvh"
    >
      <div className="sticky top-0 h-lvh overflow-hidden">
        <canvas
          ref={canvas}
          role="img"
          aria-label={t(
            'Una equis en un día, que se aleja hasta mostrar un año de marcas como un gráfico de cuadros.',
            'An X on a single day, zooming out to show a year of marks as a grid of squares.'
          )}
          className="absolute inset-0 size-full"
        />
        <div
          ref={frameBox}
          className="relative mx-auto h-svh max-w-[84rem] px-4 pt-20 sm:px-8 sm:pt-24"
        >
          {steps.map(({ title, text }, i) => (
            <div
              key={title}
              aria-hidden={i !== step}
              className={`story-step absolute w-[calc(100%-2rem)] max-w-[24rem] ${
                i === step ? 'is-on' : i < step ? 'is-past' : ''
              }`}
            >
              <h2 className="text-[clamp(4.5rem,9vw,9rem)] leading-[0.86] tracking-[-0.01em]">
                {title}
              </h2>
              <p className="mt-4 text-xl leading-relaxed text-pretty">{text}</p>
              {i === 0 && (
                <ul
                  ref={list}
                  data-on={entered || undefined}
                  className="day-list border-ink mt-5 border-y-2 sm:mt-10"
                >
                  {sampleNames(lang).map((habit, row) => (
                    <li
                      key={habit}
                      className="border-rule-strong bg-sheet flex h-11 items-center justify-between border-b pl-3 text-lg last:border-b-0 sm:h-16 sm:text-xl"
                    >
                      {habit}
                      <span className="bg-highlight text-on-highlight grid h-full w-14 place-items-center sm:w-16">
                        <Mark
                          day={`2026-01-0${row + 1}`}
                          delay={250 + row * 260}
                          className="size-7 sm:size-9"
                        />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
