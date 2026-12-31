import { getUser } from '@/lib/auth'
import { frequencyLabel } from '@/lib/habits'
import { asLang, tr } from '@/lib/i18n'
import { getPlanner } from '@/lib/store'

export const dynamic = 'force-dynamic'

/** El apóstrofo evita que una hoja de cálculo ejecute el texto como fórmula. */
const cell = (text: string) =>
  `"${text.replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`

/** Todas las marcas en un CSV: una fila por hábito y día. */
export async function GET() {
  const user = await getUser()
  if (!user) return new Response('Sin sesión', { status: 401 })
  const { habits, lang: saved, today } = await getPlanner(user.id)
  const lang = asLang(saved)
  const t = tr(lang)
  const rows = habits.flatMap((habit) =>
    // Un hábito sin marcas también sale, con el día vacío.
    (habit.days.length ? habit.days.toSorted() : ['']).map((day) => [
      habit.name,
      frequencyLabel(habit, lang),
      day,
      habit.endedOn ?? '',
    ])
  )
  const csv = [
    [
      t('hábito', 'habit'),
      t('frecuencia', 'frequency'),
      t('día cumplido', 'day done'),
      t('eliminado el', 'deleted on'),
    ],
    ...rows,
  ]
    .map((row) => row.map(cell).join(','))
    .join('\r\n')
  return new Response(`\uFEFF${csv}\r\n`, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="hoy-tambien-${today}.csv"`,
      'cache-control': 'private, no-store',
    },
  })
}
