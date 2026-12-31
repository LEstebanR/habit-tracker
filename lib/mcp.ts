import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE,
} from '@modelcontextprotocol/ext-apps/server'
import { McpServer } from '@modelcontextprotocol/server'
import * as z from 'zod'

import {
  AssistantError,
  dayReport,
  findHabit,
  habitStatus,
  historyReport,
  readDay,
  readRange,
  sameName,
  yearReport,
} from './assistant'
import { CARD_KEY, CARD_URI, makeCard, type Card } from './card'
import { CARD_HTML, ICON } from './card.gen'
import { parts, WEEKDAYS, type Day } from './dates'
import {
  DAILY,
  frequencyLabel,
  MAX_HABITS,
  MAX_NAME,
  type Habit,
  type Schedule,
} from './habits'
import { SITE_NAME, SITE_URL } from './site'
import * as store from './store'

const INSTRUCTIONS = `${SITE_NAME} es una planilla de hábitos: cada día que la persona cumple un hábito se pone una equis.
- Un día está marcado o no lo está. No hay cantidades, notas ni recordatorios.
- Un hábito se hace a diario, en días fijos (weekdays) o cierto número de veces por semana, sin importar cuáles (perWeek). Los dos primeros llevan la racha en días; el último, en semanas con la meta cumplida.
- En los días fijos, un día que no toca (due: false) no está pendiente ni rompe la racha.
- Los hábitos se nombran como los escribió la persona. Si dudas de cuáles hay, usa get_day.
- «Hoy» depende de la zona horaria de la persona: usa la fecha que devuelven las herramientas, no la tuya.
- Marca solo lo que la persona dijo que hizo. Si algo no está en la planilla, pregunta antes de crearlo.
- Los resultados se muestran en una tarjeta donde la persona puede marcar. No repitas la lista completa: comenta lo importante en una frase.
- Que hoy falte por marcar no rompe una racha. No regañes por los huecos.`

const DAY = z
  .string()
  .max(20)
  .describe('"hoy", "ayer" o una fecha AAAA-MM-DD. No admite días futuros.')
const HABIT = z
  .string()
  .min(1)
  .max(100)
  .describe('Nombre del hábito, completo o en parte, o su id.')
const NAME = z
  .string()
  .min(1)
  .max(MAX_NAME)
  .describe(
    'Corto y que se pueda responder con sí o no, como «Leer 20 minutos».'
  )
const PER_WEEK = z
  .number()
  .int()
  .min(1)
  .max(7)
  .describe(
    'Veces por semana, cuando da igual qué días. 7 = todos los días. No lo combines con weekdays.'
  )
const WEEKDAY_LIST = z
  .array(z.enum(WEEKDAYS))
  .min(1)
  .max(7)
  .describe(
    'Días fijos en que toca, como ["lunes", "miércoles"]. No lo combines con perWeek.'
  )

/** Frecuencia pedida, o la que ya había si no se indicó ninguna. */
function schedule(
  perWeek: number | undefined,
  weekdays: string[] | undefined,
  current: Schedule
): Schedule {
  if (perWeek !== undefined && weekdays) {
    throw new AssistantError(
      'Usa weekdays (días fijos) o perWeek (veces por semana), no los dos.'
    )
  }
  if (weekdays) {
    const list = weekdays.map((name) =>
      WEEKDAYS.findIndex((day) => day === name)
    )
    return { perWeek: list.length, weekdays: list }
  }
  return perWeek === undefined
    ? { perWeek: current.perWeek, weekdays: current.weekdays }
    : { perWeek, weekdays: [] }
}

type Reply = { text: string; data: object; card?: Card }

const reply = ({ text, data, card }: Reply) => ({
  content: [{ type: 'text' as const, text }],
  structuredContent: data as Record<string, unknown>,
  ...(card && { _meta: { [CARD_KEY]: card } }),
})

const week = (habits: Habit[], day: Day, today: Day, first?: string[]) =>
  makeCard({ kind: 'week', habits, day, today, url: SITE_URL }, first)

const year = (habits: Habit[], day: Day, today: Day) =>
  makeCard({ kind: 'year', habits, day, today, url: SITE_URL })

/** Los errores previsibles vuelven como texto, para que el asistente corrija. */
const guard =
  <Input>(run: (input: Input) => Promise<ReturnType<typeof reply>>) =>
  async (input: Input) => {
    try {
      return await run(input)
    } catch (error) {
      if (!(error instanceof AssistantError)) console.error('[mcp]', error)
      return {
        isError: true,
        content: [
          {
            type: 'text' as const,
            text:
              error instanceof AssistantError
                ? error.message
                : 'No se pudo completar. Inténtalo otra vez en un momento.',
          },
        ],
      }
    }
  }

const READ = { readOnlyHint: true, openWorldHint: false }
const WRITE = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
}

/** La tarjeta que se muestra en la conversación, en los clientes que saben hacerlo. */
const CARD = { ui: { resourceUri: CARD_URI } }

/** Servidor MCP de una persona. Se crea uno por petición. */
export function createServer(userId: string) {
  const server = new McpServer(
    {
      name: 'hoy-tambien',
      title: SITE_NAME,
      version: '1.0.0',
      websiteUrl: SITE_URL,
      icons: [{ src: ICON, mimeType: 'image/png', sizes: ['96x96'] }],
    },
    { instructions: INSTRUCTIONS }
  )

  registerAppTool(
    server,
    'get_day',
    {
      title: 'Ver un día',
      description:
        'Muestra los hábitos de la persona y cuáles están marcados en un día, con el avance de esa semana y la racha. Sirve para «qué me falta hoy», «cómo voy» y para saber qué hábitos existen.',
      inputSchema: z.object({ day: DAY.optional() }),
      annotations: READ,
      _meta: CARD,
    },
    guard(async ({ day }) => {
      const { habits, today } = await store.getPlanner(userId)
      const chosen = readDay(day, today)
      return reply({
        ...dayReport(habits, chosen, today),
        card: week(habits, chosen, today),
      })
    })
  )

  registerAppTool(
    server,
    'get_history',
    {
      title: 'Ver el historial',
      description:
        'Devuelve qué días se marcó cada hábito entre dos fechas (los últimos 30 días si no se indican; máximo un año). Úsalo para buscar patrones, huecos o comparar periodos.',
      inputSchema: z.object({
        from: DAY.optional(),
        to: DAY.optional(),
        habits: z
          .array(HABIT)
          .max(MAX_HABITS)
          .optional()
          .describe('Si se omite, van todos.'),
      }),
      annotations: READ,
      _meta: CARD,
    },
    guard(async ({ from, to, habits: names }) => {
      const { habits, today } = await store.getPlanner(userId)
      const { start, end } = readRange(from, to, today)
      const chosen = names?.length
        ? [...new Set(names.map((name) => findHabit(habits, name)))]
        : habits
      return reply({
        ...historyReport(chosen, start, end),
        card: year(chosen, end, today),
      })
    })
  )

  registerAppTool(
    server,
    'get_year',
    {
      title: 'Ver la constancia del año',
      description:
        'Resume un año: días cumplidos por hábito y por mes, racha actual y mejor racha.',
      inputSchema: z.object({
        year: z
          .number()
          .int()
          .min(2000)
          .max(2100)
          .optional()
          .describe('El año en curso si se omite.'),
      }),
      annotations: READ,
      _meta: CARD,
    },
    guard(async ({ year: asked }) => {
      const { habits, today } = await store.getPlanner(userId)
      const shown = asked ?? parts(today).year
      return reply({
        ...yearReport(habits, shown, today),
        card: year(habits, `${shown}-01-01`, today),
      })
    })
  )

  registerAppTool(
    server,
    'mark_habits',
    {
      title: 'Marcar o desmarcar',
      description:
        'Pone la equis (done: true) o la quita (done: false) en uno o varios hábitos, en uno o varios días. Repetirla no duplica nada.',
      inputSchema: z.object({
        habits: z.array(HABIT).min(1).max(MAX_HABITS),
        days: z
          .array(DAY)
          .min(1)
          .max(366)
          .optional()
          .describe('Solo hoy si se omite.'),
        done: z
          .boolean()
          .optional()
          .describe('true (por defecto) marca; false quita la marca.'),
      }),
      annotations: WRITE,
      _meta: CARD,
    },
    guard(async ({ habits: names, days: when, done = true }) => {
      const before = await store.getPlanner(userId)
      const chosen = [
        ...new Set(names.map((name) => findHabit(before.habits, name))),
      ]
      const days = [
        ...new Set((when ?? ['hoy']).map((d) => readDay(d, before.today))),
      ].sort()
      await store.setMarks(
        userId,
        chosen.map((h) => h.id),
        days,
        done
      )
      const after = await store.getPlanner(userId)
      const ids = new Set(chosen.map((h) => h.id))
      const list = after.habits
        .filter((h) => ids.has(h.id))
        .map((habit) => {
          const old = before.habits.find((h) => h.id === habit.id)!
          return {
            ...habitStatus(habit, days.at(-1)!),
            changed: Math.abs(habit.days.length - old.days.length),
          }
        })
      const text = [
        `${done ? 'Marcado' : 'Desmarcado'}: ${days.length > 6 ? `${days.length} días, del ${days[0]} al ${days.at(-1)}` : days.join(', ')}.`,
        ...list.map(
          (h) =>
            `- ${h.name}: ${
              h.changed
                ? `${h.changed} ${h.changed === 1 ? 'cambio' : 'cambios'}`
                : `ya estaba ${done ? 'marcado' : 'sin marcar'}`
            } · semana ${h.doneThisWeek} de ${h.perWeek} · racha ${h.streak}`
        ),
      ].join('\n')
      return reply({
        text,
        data: { today: after.today, days, done, habits: list },
        card: week(after.habits, days.at(-1)!, after.today, [...ids]),
      })
    })
  )

  registerAppTool(
    server,
    'create_habits',
    {
      title: 'Crear hábitos',
      description:
        'Agrega uno o varios hábitos a la planilla. Si ya hay uno con el mismo nombre, no lo repite. Sin perWeek ni weekdays queda a diario. Confirma con la persona el nombre y la frecuencia si no los dijo.',
      inputSchema: z.object({
        habits: z
          .array(
            z.object({
              name: NAME,
              perWeek: PER_WEEK.optional(),
              weekdays: WEEKDAY_LIST.optional(),
            })
          )
          .min(1)
          .max(20),
      }),
      annotations: WRITE,
      _meta: CARD,
    },
    guard(async ({ habits: wanted }) => {
      const { habits, today } = await store.getPlanner(userId)
      const all = [...habits]
      const created: Habit[] = []
      const skipped: Habit[] = []
      for (const { name, perWeek, weekdays } of wanted) {
        const when = schedule(perWeek, weekdays, DAILY)
        if (!name.trim()) throw new AssistantError('El nombre está vacío.')
        const existing = all.find((h) => sameName(h.name, name))
        if (existing) {
          skipped.push(existing)
          continue
        }
        if (all.length >= MAX_HABITS) {
          throw new AssistantError(
            `La planilla admite ${MAX_HABITS} hábitos y ya está llena.${
              created.length
                ? ` Antes de llegar al tope se crearon: ${created.map((h) => h.name).join(', ')}.`
                : ''
            }`
          )
        }
        const habit = await store.createHabit(userId, { name, ...when }, today)
        all.push(habit)
        created.push(habit)
      }
      const label = (h: Habit) =>
        `${h.name} (${frequencyLabel(h).toLowerCase()})`
      const text = [
        created.length && `Creados: ${created.map(label).join(', ')}.`,
        skipped.length && `Ya existían: ${skipped.map(label).join(', ')}.`,
      ]
        .filter(Boolean)
        .join('\n')
      const brief = (h: Habit) => ({
        id: h.id,
        name: h.name,
        perWeek: h.perWeek,
        weekdays: h.weekdays.map((d) => WEEKDAYS[d]),
      })
      return reply({
        text,
        data: { created: created.map(brief), existing: skipped.map(brief) },
        card: week(
          all,
          today,
          today,
          [...created, ...skipped].map((h) => h.id)
        ),
      })
    })
  )

  registerAppTool(
    server,
    'update_habit',
    {
      title: 'Editar un hábito',
      description:
        'Cambia el nombre o la frecuencia de un hábito. Las marcas se conservan; la racha se recalcula con la frecuencia nueva.',
      inputSchema: z.object({
        habit: HABIT,
        name: NAME.optional(),
        perWeek: PER_WEEK.optional(),
        weekdays: WEEKDAY_LIST.optional(),
      }),
      annotations: WRITE,
      _meta: CARD,
    },
    guard(async ({ habit: ref, name, perWeek, weekdays }) => {
      if (name === undefined && perWeek === undefined && !weekdays) {
        throw new AssistantError(
          'Indica un nombre nuevo o una frecuencia nueva.'
        )
      }
      if (name !== undefined && !name.trim()) {
        throw new AssistantError('El nombre está vacío.')
      }
      const { habits, today } = await store.getPlanner(userId)
      const habit = findHabit(habits, ref)
      await store.updateHabit(userId, habit.id, {
        name: name ?? habit.name,
        ...schedule(perWeek, weekdays, habit),
      })
      const after = await store.getPlanner(userId)
      const status = habitStatus(
        after.habits.find((h) => h.id === habit.id)!,
        today
      )
      return reply({
        text: `«${habit.name}» quedó como «${status.name}», ${status.goal.toLowerCase()}. Racha: ${status.streak}.`,
        data: { habit: status },
        card: week(after.habits, today, today, [habit.id]),
      })
    })
  )

  server.registerTool(
    'delete_habit',
    {
      title: 'Eliminar un hábito',
      description:
        'Borra un hábito y todas sus marcas, sin forma de recuperarlos. Llámala primero sin confirm: dice cuántas marcas se perderían. Solo usa confirm: true después de que la persona lo apruebe.',
      inputSchema: z.object({
        habit: HABIT,
        confirm: z
          .boolean()
          .optional()
          .describe('true solo si la persona ya aprobó perder las marcas.'),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        openWorldHint: false,
      },
    },
    guard(async ({ habit: ref, confirm }) => {
      const { habits } = await store.getPlanner(userId)
      const habit = findHabit(habits, ref)
      const marks = habit.days.length
      const data = { id: habit.id, name: habit.name, marks }
      if (!confirm) {
        return reply({
          text: `No se ha borrado nada. «${habit.name}» tiene ${marks} ${marks === 1 ? 'marca, que se perdería' : 'marcas, que se perderían'} para siempre. Pregúntale a la persona si quiere eliminarlo.`,
          data: { ...data, deleted: false },
        })
      }
      await store.deleteHabit(userId, habit.id)
      return reply({
        text: `«${habit.name}» se eliminó con sus ${marks} marcas.`,
        data: { ...data, deleted: true },
      })
    })
  )

  // Solo la llama la tarjeta, cuando el cliente no le entrega los datos.
  registerAppTool(
    server,
    'load_card',
    {
      title: 'Cargar la tarjeta',
      description: 'Datos de la semana para la tarjeta.',
      inputSchema: z.object({}),
      annotations: READ,
      _meta: { ui: { resourceUri: CARD_URI, visibility: ['app'] } },
    },
    guard(async () => {
      const { habits, today } = await store.getPlanner(userId)
      return reply({ text: '', data: {}, card: week(habits, today, today) })
    })
  )

  const ui = { prefersBorder: true }
  registerAppResource(
    server,
    'Planilla',
    CARD_URI,
    { description: 'La semana o el año de hábitos, para marcar ahí mismo.' },
    async () => ({
      contents: [
        {
          uri: CARD_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text: CARD_HTML,
          _meta: { ui },
        },
      ],
    })
  )

  return server
}
