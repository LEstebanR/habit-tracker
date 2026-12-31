import type { Metadata } from 'next'

import { SiteFooter, SiteHeader } from '@/components/site-chrome'
import { fullDay } from '@/lib/dates'
import { alternates, asLang, tr, type Lang } from '@/lib/i18n'
import { siteName } from '@/lib/site'

type Props = { params: Promise<{ lang: string }> }

const UPDATED = '2026-12-31'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang)
  const t = tr(lang)
  return {
    title: t('Privacidad', 'Privacy'),
    description: t(
      'Qué datos guarda la app, para qué se usan, quién los procesa y cómo borrarlos.',
      'What data the app keeps, what it’s for, who processes it and how to delete it.'
    ),
    alternates: alternates('/privacidad', lang),
  }
}

/** Si cambia lo que se guarda o quién lo procesa, cambia también esta página. */
const sections = (lang: Lang): [string, string[]][] => {
  const t = tr(lang)
  return [
    [
      t('Sin cuenta', 'Without an account'),
      [
        t(
          'Tu planilla se queda en este navegador. No la recibimos. Si borras los datos del navegador, se pierde.',
          'Your sheet stays in this browser. We don’t receive it. If you clear your browser data, it’s gone.'
        ),
      ],
    ],
    [
      t('Con cuenta', 'With an account'),
      [
        t(
          'Google nos da tu nombre, tu correo y tu foto. Con eso reconocemos tu cuenta. No vemos tu contraseña ni leemos nada más de Google.',
          'Google gives us your name, email and photo. We use them to recognize your account. We don’t see your password or read anything else from Google.'
        ),
        t(
          'Guardamos tus hábitos, los días que marcas, tu idioma y tu zona horaria. De cada sesión quedan la dirección IP y el navegador, por seguridad.',
          'We keep your habits, the days you mark, your language and your time zone. For each session we keep the IP address and browser, for security.'
        ),
        t(
          'Si eliminas un hábito y conservas sus marcas, siguen guardadas hasta que las borres.',
          'If you delete a habit and keep its marks, they stay until you delete them.'
        ),
        t(
          'Si activas el recordatorio, guardamos la hora y la dirección que tu navegador da para enviarte avisos.',
          'If you turn on the reminder, we keep the time and the address your browser provides for notifications.'
        ),
      ],
    ],
    [
      t('Para qué', 'What it’s for'),
      [
        t(
          'Solo para que la app funcione. No vendemos tus datos, no hay publicidad ni herramientas que midan lo que haces.',
          'Only to make the app work. We don’t sell your data, and there are no ads or tools tracking what you do.'
        ),
      ],
    ],
    [
      t('Quién los procesa', 'Who processes it'),
      [
        t(
          'Vercel aloja la app y Neon la base de datos, en Estados Unidos. Los avisos pasan por el servicio de tu navegador: Google, Apple, Mozilla o Microsoft.',
          'Vercel hosts the app and Neon the database, in the United States. Notifications go through your browser’s service: Google, Apple, Mozilla or Microsoft.'
        ),
        t(
          'Si conectas un asistente, él puede leer y cambiar tu planilla hasta que lo desconectes. Lo que lea queda sujeto a las políticas de su empresa.',
          'If you connect an assistant, it can read and change your sheet until you disconnect it. Whatever it reads is subject to its company’s policies.'
        ),
      ],
    ],
    [
      'Cookies',
      [
        t(
          'Una para mantener tu sesión y dos para recordar el idioma y el tema, compartidas con lesteban.dev.',
          'One to keep you signed in and two to remember your language and theme, shared with lesteban.dev.'
        ),
      ],
    ],
    [
      t('Tus datos son tuyos', 'Your data is yours'),
      [
        t(
          'En «Cuenta» puedes descargarlos o eliminar la cuenta. Al eliminarla se borra todo de inmediato; en las copias de seguridad puede quedar unos días.',
          'Under “Account” you can download it or delete your account. Deleting removes everything immediately; backups may keep it for a few days.'
        ),
      ],
    ],
  ]
}

export default async function Privacy({ params }: Props) {
  const lang = asLang((await params).lang)
  const t = tr(lang)
  return (
    <>
      <SiteHeader lang={lang} />
      <main className="mx-auto max-w-[84rem] px-4 pt-10 pb-20 sm:px-8 sm:pt-16">
        <h1 className="text-7xl leading-[0.86] tracking-[-0.01em] sm:text-9xl">
          {t('Privacidad', 'Privacy')}
        </h1>
        <div className="border-ink mt-10 border-y-2">
          {sections(lang).map(([title, texts]) => (
            <section
              key={title}
              className="border-rule-strong grid gap-x-12 gap-y-3 border-b py-7 last:border-b-0 md:grid-cols-[18rem_1fr]"
            >
              <h2 className="text-4xl leading-none">{title}</h2>
              <div className="max-w-[42rem] space-y-3 text-lg leading-relaxed">
                {texts.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
        <p className="text-ink-soft mt-6 text-lg">
          {t(
            `${siteName(lang)} la hace Luis Esteban Ramírez. Para cualquier duda sobre tus datos, escribe desde`,
            `${siteName(lang)} is made by Luis Esteban Ramírez. For any question about your data, get in touch at`
          )}{' '}
          <a
            href={`https://www.lesteban.dev/${lang}`}
            className="underline underline-offset-4"
          >
            lesteban.dev
          </a>
          . {t('Actualizado el', 'Updated')} {fullDay(UPDATED, lang)}.
        </p>
      </main>
      <SiteFooter lang={lang} />
    </>
  )
}
