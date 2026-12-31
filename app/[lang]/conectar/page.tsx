import type { Metadata } from 'next'

import { Connections } from '@/components/connections'
import { CopyField } from '@/components/copy-field'
import { SiteFooter, SiteHeader } from '@/components/site-chrome'
import { getUser } from '@/lib/auth'
import { alternates, asLang, tr, type Lang } from '@/lib/i18n'
import { MCP_URL } from '@/lib/site'
import { getConnections } from '@/lib/store'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang)
  const t = tr(lang)
  return {
    title: t(
      'Lleva tus hábitos desde Claude o ChatGPT',
      'Track your habits from Claude or ChatGPT'
    ),
    description: t(
      'Conecta tu asistente a la planilla y marca hábitos conversando. Servidor MCP con acceso por Google, sin claves que copiar.',
      'Connect your assistant to your sheet and mark habits by chatting. An MCP server with Google sign-in and no keys to copy.'
    ),
    alternates: alternates('/conectar', lang),
  }
}
export const dynamic = 'force-dynamic'

const PHRASES = {
  es: [
    'Hoy leí y entrené',
    '¿Qué me falta por marcar?',
    'Ayer también caminé, se me olvidó anotarlo',
    '¿Qué día de la semana fallo más?',
    'Agrega «Estudiar inglés», tres veces por semana',
    'Compara noviembre con diciembre',
  ],
  en: [
    'I read and worked out today',
    'What’s left to mark?',
    'I walked yesterday too, I forgot to log it',
    'Which day of the week do I miss most?',
    'Add “Study Spanish”, three times a week',
    'Compare November with December',
  ],
}

const CLIENTS: Record<Lang, [string, string[]][]> = {
  es: [
    [
      'Claude',
      [
        'Abre Personalizar y entra a Conectores.',
        'Elige agregar un conector personalizado y pega la dirección.',
        'Toca Conectar, entra con Google y da acceso.',
      ],
    ],
    [
      'ChatGPT',
      [
        'En Configuración, Apps, activa el modo de desarrollador. Según tu plan, puede que no aparezca.',
        'Crea una app, pega la dirección y elige OAuth.',
        'Entra con Google y da acceso.',
      ],
    ],
    [
      'Otros',
      [
        'Sirve cualquier cliente que acepte servidores MCP remotos con OAuth.',
        'Agrega un servidor HTTP con la misma dirección.',
        'El cliente abre el navegador para que des acceso.',
      ],
    ],
  ],
  en: [
    [
      'Claude',
      [
        'Open Customize and go to Connectors.',
        'Choose to add a custom connector and paste the address.',
        'Click Connect, sign in with Google and allow access.',
      ],
    ],
    [
      'ChatGPT',
      [
        'In Settings, Apps, turn on developer mode. It may not show up on every plan.',
        'Create an app, paste the address and choose OAuth.',
        'Sign in with Google and allow access.',
      ],
    ],
    [
      'Others',
      [
        'Any client that supports remote MCP servers with OAuth will work.',
        'Add an HTTP server with the same address.',
        'The client opens your browser so you can allow access.',
      ],
    ],
  ],
}

const H2 = 'text-5xl leading-[0.9] sm:text-7xl'

export default async function Connect({ params }: Props) {
  const lang = asLang((await params).lang)
  const t = tr(lang)
  const user = await getUser()
  const connections = user && (await getConnections(user.id))

  return (
    <>
      <SiteHeader lang={lang} />
      <main>
        <div className="theme-light bg-highlight">
          <div className="mx-auto max-w-[84rem] px-4 pt-10 pb-12 sm:px-8 sm:pt-16 sm:pb-16">
            <h1 className="max-w-[15ch] text-6xl leading-[0.88] tracking-[-0.01em] sm:text-9xl">
              {t(
                'Marca tus hábitos conversando',
                'Mark your habits by chatting'
              )}
            </h1>
            <p className="mt-6 max-w-[40rem] text-xl leading-relaxed">
              {t(
                'Conecta Claude, ChatGPT u otro asistente a tu planilla. Le cuentas qué hiciste, él pone la equis y te muestra la semana ahí mismo.',
                'Connect Claude, ChatGPT or another assistant to your sheet. Tell it what you did; it puts the X and shows you the week right there.'
              )}
            </p>
            <div className="mt-8 max-w-[44rem]">
              <CopyField
                label={t('Dirección del servidor MCP', 'MCP server address')}
                value={MCP_URL}
              />
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[84rem] px-4 sm:px-8">
          {connections && (
            <section className="pt-16 sm:pt-20">
              <h2 className={`${H2} mb-6`}>
                {t('Tus asistentes', 'Your assistants')}
              </h2>
              <Connections connections={connections} />
            </section>
          )}

          <section className="pt-16 sm:pt-24">
            <h2 className={H2}>{t('Cómo conectarlo', 'How to connect it')}</h2>
            <div className="mt-8 grid gap-x-10 gap-y-10 lg:grid-cols-3">
              {CLIENTS[lang].map(([name, steps]) => (
                <div key={name} className="border-ink border-t-2 pt-4">
                  <h3 className="font-display text-4xl leading-none font-bold">
                    {name}
                  </h3>
                  <ol className="marker:text-ink-soft mt-4 list-decimal space-y-2 pl-5 text-lg leading-relaxed">
                    {steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
            <h3 className="mt-12 mb-3 text-lg font-semibold">
              {t(
                'En Claude Code, un solo comando',
                'In Claude Code, one command'
              )}
            </h3>
            <div className="max-w-[60rem]">
              <CopyField
                label={t('Comando para Claude Code', 'Claude Code command')}
                value={`claude mcp add --transport http hoy-tambien ${MCP_URL}`}
              />
            </div>
          </section>

          <section className="grid gap-x-16 gap-y-8 pt-16 sm:pt-24 lg:grid-cols-2">
            <h2 className={H2}>
              {t('Qué le puedes decir', 'What you can say')}
            </h2>
            <ul className="border-ink border-y-2">
              {PHRASES[lang].map((phrase) => (
                <li
                  key={phrase}
                  className="border-rule-strong border-b py-3 text-xl last:border-b-0"
                >
                  {phrase}
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-x-16 gap-y-6 py-16 sm:py-24 lg:grid-cols-2">
            <h2 className={H2}>{t('Qué puede hacer', 'What it can do')}</h2>
            <div className="max-w-[42rem] space-y-4 text-lg leading-relaxed">
              <p>
                {t(
                  'Ver tus hábitos, tu historial y tus rachas. Marcar y desmarcar días, crear hábitos, cambiarles el nombre o la meta y eliminarlos. Tiene instrucciones de preguntarte antes de borrar.',
                  'See your habits, history and streaks. Mark and unmark days, create habits, rename them, change their goal and delete them. It’s instructed to ask you before deleting.'
                )}
              </p>
              <p>
                {t(
                  'Cada persona entra con su cuenta de Google y solo llega a su planilla. Lo que tu asistente consulte queda sujeto a las políticas de esa empresa.',
                  'Each person signs in with their own Google account and only reaches their own sheet. Whatever your assistant reads is subject to that company’s policies.'
                )}
              </p>
              <p>
                {t(
                  'Lo desconectas cuando quieras desde esta página y pierde el acceso de inmediato.',
                  'You can disconnect it from this page at any time and it loses access immediately.'
                )}
              </p>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </>
  )
}
