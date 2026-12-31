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
  weekLine,
  yearReport,
} from './assistant'
import { CARD_KEY, CARD_URI, makeCard, type Card } from './card'
import { CARD_HTML, ICON } from './card.gen'
import { parts, WEEKDAYS, type Day } from './dates'
import {
  DAILY,
  inlineFrequency,
  MAX_HABITS,
  isActive,
  isPaused,
  MAX_NAME,
  togglePause,
  type Habit,
  type Schedule,
} from './habits'
import { localize, tr, type Lang } from './i18n'
import { absolute, siteName, SITE_URL } from './site'
import * as store from './store'

const instructions = (lang: Lang) =>
  tr(lang)(
    `${siteName('es')} es una planilla de hábitos: cada día que la persona cumple un hábito se pone una equis.
- Un día está marcado o no lo está. No hay cantidades, notas ni recordatorios.
- Un hábito se hace a diario, en días fijos (weekdays) o cierto número de veces por semana, sin importar cuáles (perWeek). Los dos primeros llevan la racha en días; el último, en semanas con la meta cumplida.
- En los días fijos, un día que no toca (due: false) no está pendiente ni rompe la racha.
- Un hábito en pausa no está pendiente y conserva su racha. Si la persona quiere descansar de uno, propón pausarlo antes que eliminarlo.
- Los hábitos se nombran como los escribió la persona. Si dudas de cuáles hay, usa get_day.
- «Hoy» depende de la zona horaria de la persona: usa la fecha que devuelven las herramientas, no la tuya.
- Marca solo lo que la persona dijo que hizo. Si algo no está en la planilla, pregunta antes de crearlo.
- Los resultados se muestran en una tarjeta donde la persona puede marcar. No repitas la lista completa: comenta lo importante en una frase.
- Que hoy falte por marcar no rompe una racha. No regañes por los huecos.`,
    `${siteName('en')} is a habit sheet: each day the person keeps a habit, it gets an X.
- A day is either marked or not. There are no amounts, notes or reminders.
- A habit is done daily, on set days (weekdays) or a number of times a week on any days (perWeek). The first two count their streak in days; the last one, in weeks that hit the goal.
- On set days, a day that isn’t due (due: false) is not pending and doesn’t break the streak.
- A paused habit is not pending and keeps its streak. If the person wants a break from one, suggest pausing it rather than deleting it.
- Habits are named the way the person wrote them. If you’re not sure which ones exist, use get_day.
- “Today” depends on the person’s time zone: use the date the tools return, not yours.
- Only mark what the person said they did. If something isn’t on the sheet, ask before creating it.
- Results are shown in a card where the person can mark days. Don’t repeat the whole list: say what matters in one sentence.
- Not having marked today yet doesn’t break a streak. Don’t scold about gaps.`
  )

// Se aceptan los nombres en los dos idiomas, por si la persona cambia el suyo.
const WEEKDAY_NAMES = [...WEEKDAYS.es, ...WEEKDAYS.en]

const inputs = (lang: Lang) => {
  const t = tr(lang)
  return {
    DAY: z
      .string()
      .max(20)
      .describe(
        t(
          '"hoy", "ayer" o una fecha AAAA-MM-DD. No admite días futuros.',
          '"today", "yesterday" or a YYYY-MM-DD date. Future days are not allowed.'
        )
      ),
    HABIT: z
      .string()
      .min(1)
      .max(100)
      .describe(
        t(
          'Nombre del hábito, completo o en parte, o su id.',
          'Name of the habit, whole or partial, or its id.'
        )
      ),
    NAME: z
      .string()
      .min(1)
      .max(MAX_NAME)
      .describe(
        t(
          'Corto y que se pueda responder con sí o no, como «Leer 20 minutos».',
          'Short and answerable with yes or no, like “Read for 20 minutes”.'
        )
      ),
    PER_WEEK: z
      .number()
      .int()
      .min(1)
      .max(7)
      .describe(
        t(
          'Veces por semana, cuando da igual qué días. 7 = todos los días. No lo combines con weekdays.',
          'Times a week, when any days will do. 7 = every day. Don’t combine it with weekdays.'
        )
      ),
    WEEKDAY_LIST: z
      .array(z.enum(WEEKDAY_NAMES))
      .min(1)
      .max(7)
      .describe(
        t(
          'Días fijos en que toca, como ["lunes", "miércoles"]. No lo combines con perWeek.',
          'Set days it is due, like ["Monday", "Wednesday"]. Don’t combine it with perWeek.'
        )
      ),
  }
}

/** Frecuencia pedida, o la que ya había si no se indicó ninguna. */
function schedule(
  perWeek: number | undefined,
  weekdays: string[] | undefined,
  current: Schedule,
  lang: Lang
): Schedule {
  if (perWeek !== undefined && weekdays) {
    throw new AssistantError(
      tr(lang)(
        'Usa weekdays (días fijos) o perWeek (veces por semana), no los dos.',
        'Use weekdays (set days) or perWeek (times a week), not both.'
      )
    )
  }
  if (weekdays) {
    const list = [
      ...new Set(weekdays.map((name) => WEEKDAY_NAMES.indexOf(name) % 7)),
    ]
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

/** Los errores previsibles vuelven como texto, para que el asistente corrija. */
const guard =
  (lang: Lang) =>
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
                : tr(lang)(
                    'No se pudo completar. Inténtalo otra vez en un momento.',
                    'Something went wrong. Try again in a moment.'
                  ),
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
export function createServer(userId: string, lang: Lang) {
  const t = tr(lang)
  const { DAY, HABIT, NAME, PER_WEEK, WEEKDAY_LIST } = inputs(lang)
  const run = guard(lang)
  const url = absolute(localize('/', lang))
  const week = (habits: Habit[], day: Day, today: Day, first?: string[]) =>
    makeCard(
      {
        kind: 'week',
        lang,
        habits: habits.filter(isActive),
        day,
        today,
        url,
      },
      first
    )
  const year = (habits: Habit[], day: Day, today: Day) =>
    makeCard({ kind: 'year', lang, habits, day, today, url })

  /** Lo que se lleva hoy. Lo eliminado solo sale en el historial y en el año. */
  const current = async () => {
    const planner = await store.getPlanner(userId)
    return { ...planner, habits: planner.habits.filter((h) => !h.endedOn) }
  }

  const server = new McpServer(
    {
      name: 'hoy-tambien',
      title: siteName(lang),
      version: '1.0.0',
      websiteUrl: SITE_URL,
      icons: [{ src: ICON, mimeType: 'image/png', sizes: ['96x96'] }],
    },
    { instructions: instructions(lang) }
  )

  registerAppTool(
    server,
    'get_day',
    {
      title: t('Ver un día', 'See a day'),
      description: t(
        'Muestra los hábitos de la persona y cuáles están marcados en un día, con el avance de esa semana y la racha. Sirve para «qué me falta hoy», «cómo voy» y para saber qué hábitos existen.',
        'Shows the person’s habits and which ones are marked on a day, with that week’s progress and the streak. Good for “what’s left today”, “how am I doing” and finding out which habits exist.'
      ),
      inputSchema: z.object({ day: DAY.optional() }),
      annotations: READ,
      _meta: CARD,
    },
    run(async ({ day }) => {
      const { habits, today } = await current()
      const chosen = readDay(day, today, lang)
      return reply({
        ...dayReport(habits, chosen, today, lang),
        card: week(habits, chosen, today),
      })
    })
  )

  registerAppTool(
    server,
    'get_history',
    {
      title: t('Ver el historial', 'See history'),
      description: t(
        'Devuelve qué días se marcó cada hábito entre dos fechas (los últimos 30 días si no se indican; máximo un año). Úsalo para buscar patrones, huecos o comparar periodos.',
        'Returns which days each habit was marked between two dates (the last 30 days by default; one year at most). Use it to find patterns or gaps, or to compare periods.'
      ),
      inputSchema: z.object({
        from: DAY.optional(),
        to: DAY.optional(),
        habits: z
          .array(HABIT)
          .max(MAX_HABITS)
          .optional()
          .describe(t('Si se omite, van todos.', 'All of them if omitted.')),
      }),
      annotations: READ,
      _meta: CARD,
    },
    run(async ({ from, to, habits: names }) => {
      const { habits, today } = await store.getPlanner(userId)
      const { start, end } = readRange(from, to, today, lang)
      const chosen = names?.length
        ? [...new Set(names.map((name) => findHabit(habits, name, lang)))]
        : habits
      return reply({
        ...historyReport(chosen, start, end, lang),
        card: year(chosen, end, today),
      })
    })
  )

  registerAppTool(
    server,
    'get_year',
    {
      title: t('Ver la constancia del año', 'See the year'),
      description: t(
        'Resume un año: días cumplidos por hábito y por mes, racha actual y mejor racha.',
        'Summarizes a year: days done by habit and by month, current streak and best streak.'
      ),
      inputSchema: z.object({
        year: z
          .number()
          .int()
          .min(2000)
          .max(2100)
          .optional()
          .describe(
            t('El año en curso si se omite.', 'The current year if omitted.')
          ),
      }),
      annotations: READ,
      _meta: CARD,
    },
    run(async ({ year: asked }) => {
      const { habits, today } = await store.getPlanner(userId)
      const shown = asked ?? parts(today).year
      return reply({
        ...yearReport(habits, shown, today, lang),
        card: year(habits, `${shown}-01-01`, today),
      })
    })
  )

  registerAppTool(
    server,
    'mark_habits',
    {
      title: t('Marcar o desmarcar', 'Mark or unmark'),
      description: t(
        'Pone la equis (done: true) o la quita (done: false) en uno o varios hábitos, en uno o varios días. Repetirla no duplica nada.',
        'Puts the X (done: true) or removes it (done: false) for one or more habits on one or more days. Repeating it doesn’t duplicate anything.'
      ),
      inputSchema: z.object({
        habits: z.array(HABIT).min(1).max(MAX_HABITS),
        days: z
          .array(DAY)
          .min(1)
          .max(366)
          .optional()
          .describe(t('Solo hoy si se omite.', 'Only today if omitted.')),
        done: z
          .boolean()
          .optional()
          .describe(
            t(
              'true (por defecto) marca; false quita la marca.',
              'true (default) marks; false removes the mark.'
            )
          ),
      }),
      annotations: WRITE,
      _meta: CARD,
    },
    run(async ({ habits: names, days: when, done = true }) => {
      const before = await current()
      const chosen = [
        ...new Set(names.map((name) => findHabit(before.habits, name, lang))),
      ]
      const days = [
        ...new Set(
          (when ?? ['hoy']).map((d) => readDay(d, before.today, lang))
        ),
      ].sort()
      await store.setMarks(
        userId,
        chosen.map((h) => h.id),
        days,
        done
      )
      const after = await current()
      const ids = new Set(chosen.map((h) => h.id))
      const list = after.habits
        .filter((h) => ids.has(h.id))
        .map((habit) => {
          const old = before.habits.find((h) => h.id === habit.id)!
          return {
            ...habitStatus(habit, days.at(-1)!, lang),
            changed: Math.abs(habit.days.length - old.days.length),
          }
        })
      const text = [
        `${done ? t('Marcado', 'Marked') : t('Desmarcado', 'Unmarked')}: ${
          days.length > 6
            ? t(
                `${days.length} días, del ${days[0]} al ${days.at(-1)}`,
                `${days.length} days, from ${days[0]} to ${days.at(-1)}`
              )
            : days.join(', ')
        }.`,
        ...list.map(
          (h) =>
            `- ${h.name}: ${
              h.changed
                ? `${h.changed} ${h.changed === 1 ? t('cambio', 'change') : t('cambios', 'changes')}`
                : t(
                    `ya estaba ${done ? 'marcado' : 'sin marcar'}`,
                    `was already ${done ? 'marked' : 'unmarked'}`
                  )
            } · ${weekLine(h, lang)}`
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
      title: t('Crear hábitos', 'Create habits'),
      description: t(
        'Agrega uno o varios hábitos a la planilla. Si ya hay uno con el mismo nombre, no lo repite. Sin perWeek ni weekdays queda a diario. Confirma con la persona el nombre y la frecuencia si no los dijo.',
        'Adds one or more habits to the sheet. If one with the same name exists, it isn’t repeated. Without perWeek or weekdays it is daily. Confirm the name and frequency with the person if they didn’t say.'
      ),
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
    run(async ({ habits: wanted }) => {
      const { habits, today } = await current()
      const all = [...habits]
      const created: Habit[] = []
      const skipped: Habit[] = []
      for (const { name, perWeek, weekdays } of wanted) {
        const when = schedule(perWeek, weekdays, DAILY, lang)
        if (!name.trim())
          throw new AssistantError(
            t('El nombre está vacío.', 'The name is empty.')
          )
        const existing = all.find((h) => sameName(h.name, name))
        if (existing) {
          skipped.push(existing)
          continue
        }
        if (all.length >= MAX_HABITS) {
          throw new AssistantError(
            t(
              `La planilla admite ${MAX_HABITS} hábitos y ya está llena.`,
              `The sheet holds ${MAX_HABITS} habits and it is full.`
            ) +
              (created.length
                ? ` ${t('Antes de llegar al tope se crearon', 'Created before reaching the limit')}: ${created.map((h) => h.name).join(', ')}.`
                : '')
          )
        }
        const habit = await store.createHabit(userId, { name, ...when }, today)
        all.push(habit)
        created.push(habit)
      }
      const label = (h: Habit) => `${h.name} (${inlineFrequency(h, lang)})`
      const text = [
        created.length &&
          `${t('Creados', 'Created')}: ${created.map(label).join(', ')}.`,
        skipped.length &&
          `${t('Ya existían', 'Already there')}: ${skipped.map(label).join(', ')}.`,
      ]
        .filter(Boolean)
        .join('\n')
      const brief = (h: Habit) => ({
        id: h.id,
        name: h.name,
        perWeek: h.perWeek,
        weekdays: h.weekdays.map((d) => WEEKDAYS[lang][d]),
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
      title: t('Editar un hábito', 'Edit a habit'),
      description: t(
        'Cambia el nombre o la frecuencia de un hábito, lo pausa o lo reanuda. Las marcas se conservan; la racha se recalcula con la frecuencia nueva.',
        'Changes a habit’s name or frequency, pauses it or resumes it. Marks are kept; the streak is recalculated with the new frequency.'
      ),
      inputSchema: z.object({
        habit: HABIT,
        name: NAME.optional(),
        perWeek: PER_WEEK.optional(),
        weekdays: WEEKDAY_LIST.optional(),
        paused: z
          .boolean()
          .optional()
          .describe(
            t(
              'true lo pone en pausa desde hoy; false lo reanuda.',
              'true pauses it from today; false resumes it.'
            )
          ),
      }),
      annotations: WRITE,
      _meta: CARD,
    },
    run(async ({ habit: ref, name, perWeek, weekdays, paused }) => {
      const edits =
        name !== undefined || perWeek !== undefined || weekdays !== undefined
      if (!edits && paused === undefined) {
        throw new AssistantError(
          t(
            'Indica un nombre, una frecuencia o si queda en pausa.',
            'Provide a name, a frequency or whether it is paused.'
          )
        )
      }
      if (name !== undefined && !name.trim()) {
        throw new AssistantError(
          t('El nombre está vacío.', 'The name is empty.')
        )
      }
      const { habits, today } = await current()
      const habit = findHabit(habits, ref, lang)
      if (edits) {
        await store.updateHabit(userId, habit.id, {
          name: name ?? habit.name,
          ...schedule(perWeek, weekdays, habit, lang),
        })
      }
      if (paused !== undefined && paused !== isPaused(habit)) {
        const { pauses = [] } = togglePause(habit, today)
        await store.setPauses(userId, habit.id, pauses)
      }
      const after = await current()
      const status = habitStatus(
        after.habits.find((h) => h.id === habit.id)!,
        today,
        lang
      )
      const goal = inlineFrequency(
        after.habits.find((h) => h.id === habit.id)!,
        lang
      )
      return reply({
        text: t(
          `«${habit.name}» quedó como «${status.name}», ${goal}${status.paused ? ', en pausa' : ''}. Racha: ${status.streak}.`,
          `“${habit.name}” is now “${status.name}”, ${goal}${status.paused ? ', paused' : ''}. Streak: ${status.streak}.`
        ),
        data: { habit: status },
        card: week(after.habits, today, today, [habit.id]),
      })
    })
  )

  server.registerTool(
    'delete_habit',
    {
      title: t('Eliminar un hábito', 'Delete a habit'),
      description: t(
        'Saca un hábito de la planilla. Llámala primero solo con habit: dice cuántas marcas tiene. Pregúntale a la persona si quiere conservarlas y usa marks: "keep" (siguen en el historial y en los gráficos) o "delete" (se borran para siempre).',
        'Takes a habit off the sheet. Call it first with habit only: it says how many marks it has. Ask the person whether to keep them, then use marks: "keep" (they stay in history and charts) or "delete" (they are gone forever).'
      ),
      inputSchema: z.object({
        habit: HABIT,
        marks: z
          .enum(['keep', 'delete'])
          .optional()
          .describe(
            t(
              'Lo que decidió la persona sobre las marcas. Omítelo si aún no ha respondido.',
              'What the person decided about the marks. Omit it if they haven’t answered yet.'
            )
          ),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        openWorldHint: false,
      },
    },
    run(async ({ habit: ref, marks: choice }) => {
      const { habits, today } = await current()
      const habit = findHabit(habits, ref, lang)
      const marks = habit.days.length
      const data = { id: habit.id, name: habit.name, marks }
      const count = `${marks} ${marks === 1 ? t('marca', 'mark') : t('marcas', 'marks')}`
      if (!choice) {
        return reply({
          text: t(
            `No se ha eliminado nada. «${habit.name}» tiene ${count}. Pregúntale a la persona si quiere conservarlas en los gráficos o borrarlas para siempre.`,
            `Nothing has been deleted. “${habit.name}” has ${count}. Ask the person whether to keep them in the charts or delete them forever.`
          ),
          data: { ...data, deleted: false },
        })
      }
      const keep = choice === 'keep'
      if (keep) await store.endHabit(userId, habit.id, today)
      else await store.deleteHabit(userId, habit.id)
      return reply({
        text: keep
          ? t(
              `«${habit.name}» salió de la planilla. Se conservan ${count}.`,
              `“${habit.name}” is off the sheet. Kept: ${count}.`
            )
          : t(
              `«${habit.name}» se eliminó con ${count}.`,
              `“${habit.name}” was deleted with ${count}.`
            ),
        data: { ...data, deleted: true, kept: keep },
      })
    })
  )

  // Solo la llama la tarjeta, cuando el cliente no le entrega los datos.
  registerAppTool(
    server,
    'load_card',
    {
      title: t('Cargar la tarjeta', 'Load the card'),
      description: t(
        'Datos de la semana para la tarjeta.',
        'Week data for the card.'
      ),
      inputSchema: z.object({}),
      annotations: READ,
      _meta: { ui: { resourceUri: CARD_URI, visibility: ['app'] } },
    },
    run(async () => {
      const { habits, today } = await current()
      return reply({ text: '', data: {}, card: week(habits, today, today) })
    })
  )

  const ui = { prefersBorder: true }
  registerAppResource(
    server,
    t('Planilla', 'Sheet'),
    CARD_URI,
    {
      description: t(
        'La semana o el año de hábitos, para marcar ahí mismo.',
        'The week or year of habits, to mark right there.'
      ),
    },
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
