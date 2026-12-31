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
import { parts } from './dates'
import { frequencyLabel, MAX_HABITS, MAX_NAME } from './habits'
import { SITE_NAME, SITE_URL } from './site'
import * as store from './store'

const INSTRUCTIONS = `${SITE_NAME} es una planilla de hábitos: cada día que la persona cumple un hábito se pone una equis.
- Un día está marcado o no lo está. No hay cantidades, notas ni recordatorios.
- Cada hábito tiene una meta de 1 a 7 veces por semana; 7 es todos los días. Los diarios llevan la racha en días y los demás en semanas con la meta cumplida.
- Los hábitos se nombran como los escribió la persona. Si dudas de cuáles hay, usa get_day.
- «Hoy» depende de la zona horaria de la persona: usa la fecha que devuelven las herramientas, no la tuya.
- Marca solo lo que la persona dijo que hizo. Si algo no está en la planilla, pregunta antes de crearlo.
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
  .describe('Meta de veces por semana. 7 = todos los días.')

const reply = ({ text, data }: { text: string; data: object }) => ({
  content: [{ type: 'text' as const, text }],
  structuredContent: data as Record<string, unknown>,
})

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

/** Servidor MCP de una persona. Se crea uno por petición. */
export function createServer(userId: string) {
  const server = new McpServer(
    {
      name: 'hoy-tambien',
      title: SITE_NAME,
      version: '1.0.0',
      websiteUrl: SITE_URL,
      icons: [{ src: `${SITE_URL}/icon.svg`, mimeType: 'image/svg+xml' }],
    },
    { instructions: INSTRUCTIONS }
  )

  server.registerTool(
    'get_day',
    {
      title: 'Ver un día',
      description:
        'Muestra los hábitos de la persona y cuáles están marcados en un día, con el avance de esa semana y la racha. Sirve para «qué me falta hoy», «cómo voy» y para saber qué hábitos existen.',
      inputSchema: z.object({ day: DAY.optional() }),
      annotations: READ,
    },
    guard(async ({ day }) => {
      const { habits, today } = await store.getPlanner(userId)
      return reply(dayReport(habits, readDay(day, today), today))
    })
  )

  server.registerTool(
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
    },
    guard(async ({ from, to, habits: names }) => {
      const { habits, today } = await store.getPlanner(userId)
      const { start, end } = readRange(from, to, today)
      const chosen = names?.length
        ? [...new Set(names.map((name) => findHabit(habits, name)))]
        : habits
      return reply(historyReport(chosen, start, end))
    })
  )

  server.registerTool(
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
    },
    guard(async ({ year }) => {
      const { habits, today } = await store.getPlanner(userId)
      return reply(yearReport(habits, year ?? parts(today).year, today))
    })
  )

  server.registerTool(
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
      })
    })
  )

  server.registerTool(
    'create_habits',
    {
      title: 'Crear hábitos',
      description:
        'Agrega uno o varios hábitos a la planilla. Si ya hay uno con el mismo nombre, no lo repite. Confirma con la persona el nombre y la meta si no los dijo.',
      inputSchema: z.object({
        habits: z
          .array(
            z.object({
              name: NAME,
              perWeek: PER_WEEK.optional().describe(
                'Meta de veces por semana, de 1 a 7. Todos los días (7) si se omite.'
              ),
            })
          )
          .min(1)
          .max(20),
      }),
      annotations: WRITE,
    },
    guard(async ({ habits: wanted }) => {
      const { habits, today } = await store.getPlanner(userId)
      const all = [...habits]
      const created = []
      const skipped = []
      for (const { name, perWeek = 7 } of wanted) {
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
        const habit = await store.createHabit(userId, { name, perWeek }, today)
        all.push(habit)
        created.push(habit)
      }
      const label = (h: { name: string; perWeek: number }) =>
        `${h.name} (${frequencyLabel(h.perWeek).toLowerCase()})`
      const text = [
        created.length && `Creados: ${created.map(label).join(', ')}.`,
        skipped.length && `Ya existían: ${skipped.map(label).join(', ')}.`,
      ]
        .filter(Boolean)
        .join('\n')
      const brief = (h: { id: string; name: string; perWeek: number }) => ({
        id: h.id,
        name: h.name,
        perWeek: h.perWeek,
      })
      return reply({
        text,
        data: { created: created.map(brief), existing: skipped.map(brief) },
      })
    })
  )

  server.registerTool(
    'update_habit',
    {
      title: 'Editar un hábito',
      description:
        'Cambia el nombre o la meta semanal de un hábito. Las marcas se conservan; la racha se recalcula con la meta nueva.',
      inputSchema: z.object({
        habit: HABIT,
        name: NAME.optional(),
        perWeek: PER_WEEK.optional(),
      }),
      annotations: WRITE,
    },
    guard(async ({ habit: ref, name, perWeek }) => {
      if (name === undefined && perWeek === undefined) {
        throw new AssistantError('Indica un nombre nuevo o una meta nueva.')
      }
      if (name !== undefined && !name.trim()) {
        throw new AssistantError('El nombre está vacío.')
      }
      const { habits, today } = await store.getPlanner(userId)
      const habit = findHabit(habits, ref)
      await store.updateHabit(userId, habit.id, {
        name: name ?? habit.name,
        perWeek: perWeek ?? habit.perWeek,
      })
      const after = await store.getPlanner(userId)
      const status = habitStatus(
        after.habits.find((h) => h.id === habit.id)!,
        today
      )
      return reply({
        text: `«${habit.name}» quedó como «${status.name}», ${status.goal.toLowerCase()}. Racha: ${status.streak}.`,
        data: { habit: status },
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

  return server
}
