import type { Metadata } from 'next'

import { Connections } from '@/components/connections'
import { CopyField } from '@/components/copy-field'
import { SiteFooter, SiteHeader } from '@/components/site-chrome'
import { getUser } from '@/lib/auth'
import { MCP_URL } from '@/lib/site'
import { getConnections } from '@/lib/store'

export const metadata: Metadata = {
  title: 'Lleva tus hábitos desde Claude o ChatGPT',
  description:
    'Conecta tu asistente a la planilla y marca hábitos conversando. Servidor MCP con acceso por Google, sin claves que copiar.',
  alternates: { canonical: '/conectar' },
}
export const dynamic = 'force-dynamic'

const PHRASES = [
  'Hoy leí y entrené',
  '¿Qué me falta por marcar?',
  'Ayer también caminé, se me olvidó anotarlo',
  '¿Qué día de la semana fallo más?',
  'Agrega «Estudiar inglés», tres veces por semana',
  'Compara noviembre con diciembre',
]

const CLIENTS: [string, string[]][] = [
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
]

const H2 = 'text-5xl leading-[0.9] sm:text-7xl'

export default async function Connect() {
  const user = await getUser()
  const connections = user && (await getConnections(user.id))

  return (
    <>
      <SiteHeader />
      <main>
        <div className="theme-light bg-highlight">
          <div className="mx-auto max-w-[84rem] px-4 pt-10 pb-12 sm:px-8 sm:pt-16 sm:pb-16">
            <h1 className="max-w-[15ch] text-6xl leading-[0.88] tracking-[-0.01em] sm:text-9xl">
              Marca tus hábitos conversando
            </h1>
            <p className="mt-6 max-w-[40rem] text-xl leading-relaxed">
              Conecta Claude, ChatGPT u otro asistente a tu planilla. Le cuentas
              qué hiciste, él pone la equis y te muestra la semana ahí mismo.
            </p>
            <div className="mt-8 max-w-[44rem]">
              <CopyField label="Dirección del servidor MCP" value={MCP_URL} />
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[84rem] px-4 sm:px-8">
          {connections && (
            <section className="pt-16 sm:pt-20">
              <h2 className={`${H2} mb-6`}>Tus asistentes</h2>
              <Connections connections={connections} />
            </section>
          )}

          <section className="pt-16 sm:pt-24">
            <h2 className={H2}>Cómo conectarlo</h2>
            <div className="mt-8 grid gap-x-10 gap-y-10 lg:grid-cols-3">
              {CLIENTS.map(([name, steps]) => (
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
              En Claude Code, un solo comando
            </h3>
            <div className="max-w-[60rem]">
              <CopyField
                label="Comando para Claude Code"
                value={`claude mcp add --transport http hoy-tambien ${MCP_URL}`}
              />
            </div>
          </section>

          <section className="grid gap-x-16 gap-y-8 pt-16 sm:pt-24 lg:grid-cols-2">
            <h2 className={H2}>Qué le puedes decir</h2>
            <ul className="border-ink border-y-2">
              {PHRASES.map((phrase) => (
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
            <h2 className={H2}>Qué puede hacer</h2>
            <div className="max-w-[42rem] space-y-4 text-lg leading-relaxed">
              <p>
                Ver tus hábitos, tu historial y tus rachas. Marcar y desmarcar
                días, crear hábitos, cambiarles el nombre o la meta y
                eliminarlos. Tiene instrucciones de preguntarte antes de borrar.
              </p>
              <p>
                Cada persona entra con su cuenta de Google y solo llega a su
                planilla. Lo que tu asistente consulte queda sujeto a las
                políticas de esa empresa.
              </p>
              <p>
                Lo desconectas cuando quieras desde esta página y pierde el
                acceso de inmediato.
              </p>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
