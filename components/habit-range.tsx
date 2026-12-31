import { tr, type Lang } from '@/lib/i18n'

/** 254 casillas: el rango completo que midió el estudio de Lally. */
export function HabitRange({ lang }: { lang: Lang }) {
  const t = tr(lang)
  const marks: Record<number, string> = {
    18: t('La persona más rápida del estudio', 'The fastest person studied'),
    21: t('El número popular', 'The popular number'),
    66: t('La mitad ya había llegado', 'Half had already got there'),
    254: t('La estimación más larga', 'The longest estimate'),
  }
  return (
    <div>
      <div
        role="img"
        aria-label={t(
          '254 días en casillas, con el 18, el 21, el 66 y el 254 destacados',
          '254 days as squares, with 18, 21, 66 and 254 highlighted'
        )}
        className="grid grid-cols-[repeat(auto-fill,minmax(1.1rem,1fr))] gap-[3px]"
      >
        {Array.from({ length: 254 }, (_, i) => {
          const day = i + 1
          return (
            <span
              key={day}
              className={`font-display grid aspect-square place-items-center rounded-[2px] text-xs leading-none font-bold ${
                day === 21
                  ? 'bg-highlight text-on-highlight'
                  : day in marks
                    ? 'bg-ink text-paper'
                    : ''
              }`}
              style={
                day in marks
                  ? undefined
                  : { background: `var(--level-${day < 66 ? 1 : 0})` }
              }
            >
              {day in marks && day}
            </span>
          )
        })}
      </div>
      <dl className="border-ink mt-6 grid border-t-2 sm:grid-cols-2 sm:gap-x-8">
        {Object.entries(marks).map(([day, text]) => (
          <div
            key={day}
            className="border-rule-strong flex items-baseline gap-4 border-b py-2"
          >
            <dt className="font-display w-14 text-3xl font-bold">{day}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
