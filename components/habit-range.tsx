const MARKS: Record<number, string> = {
  18: 'La persona más rápida del estudio',
  21: 'El número popular',
  66: 'La mitad ya había llegado',
  254: 'La estimación más larga',
}

/** 254 casillas: el rango completo que midió el estudio de Lally. */
export function HabitRange() {
  return (
    <div>
      <div
        role="img"
        aria-label="254 días en casillas, con el 18, el 21, el 66 y el 254 destacados"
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
                  : day in MARKS
                    ? 'bg-ink text-paper'
                    : ''
              }`}
              style={
                day in MARKS
                  ? undefined
                  : { background: `var(--level-${day < 66 ? 1 : 0})` }
              }
            >
              {day in MARKS && day}
            </span>
          )
        })}
      </div>
      <dl className="border-ink mt-6 grid border-t-2 sm:grid-cols-2 sm:gap-x-8">
        {Object.entries(MARKS).map(([day, text]) => (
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
