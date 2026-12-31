import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { DeleteAccount, SignOut } from '@/components/account-actions'
import { Reminder } from '@/components/reminder'
import { SiteFooter, SiteHeader } from '@/components/site-chrome'
import { getUser } from '@/lib/auth'
import { asLang, localize, tr } from '@/lib/i18n'
import { prisma } from '@/lib/prisma'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: tr(asLang((await params).lang))('Tu cuenta', 'Your account'),
    robots: { index: false },
  }
}

function Row({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="border-rule-strong grid gap-x-12 gap-y-4 border-b py-8 last:border-b-0 md:grid-cols-[16rem_1fr]">
      <h2 className="text-4xl leading-none">{title}</h2>
      <div className="max-w-[38rem] text-lg leading-relaxed">{children}</div>
    </section>
  )
}

export default async function Account({ params }: Props) {
  const lang = asLang((await params).lang)
  const t = tr(lang)
  const user = await getUser()
  if (!user) redirect(`/${lang}`)
  const { reminderHour } = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { reminderHour: true },
  })
  const pushKey = process.env.VAPID_PUBLIC_KEY

  return (
    <>
      <SiteHeader lang={lang} signedIn />
      <main className="mx-auto max-w-[84rem] px-4 pt-10 pb-20 sm:px-8 sm:pt-16">
        <h1 className="text-7xl leading-[0.86] tracking-[-0.01em] sm:text-9xl">
          {t('Tu cuenta', 'Your account')}
        </h1>
        <p className="mt-4 text-xl break-words">
          <strong className="font-semibold">{user.name}</strong>
          <br />
          {user.email}
        </p>
        <div className="border-ink mt-10 border-y-2">
          {pushKey && (
            <Row title={t('Recordatorio', 'Reminder')}>
              <Reminder hour={reminderHour} publicKey={pushKey} />
            </Row>
          )}
          <Row title={t('En tu celular', 'On your phone')}>
            <p className="mb-4">
              {t(
                'Agrégala a la pantalla de inicio y ábrela como una app.',
                'Add it to your home screen and open it like an app.'
              )}
            </p>
            <Link href={localize('/instalar', lang)} className="btn-line">
              {t('Ver los pasos', 'See the steps')}
            </Link>
          </Row>
          <Row title={t('Asistentes', 'Assistants')}>
            <p className="mb-4">
              {t(
                'Marca tus hábitos desde Claude o ChatGPT.',
                'Mark your habits from Claude or ChatGPT.'
              )}
            </p>
            <Link href={localize('/conectar', lang)} className="btn-line">
              {t('Ver mis asistentes', 'See my assistants')}
            </Link>
          </Row>
          <Row title={t('Tus datos', 'Your data')}>
            <p className="mb-4">
              {t(
                'Todas tus marcas en un archivo que abre en Excel o Google Sheets.',
                'All your marks in a file that opens in Excel or Google Sheets.'
              )}
            </p>
            {/* Es un archivo, no una página. */}
            <a href="/api/export" download className="btn-line">
              {t('Descargar', 'Download')}
            </a>
          </Row>
          <Row title={t('Salir', 'Sign out')}>
            <SignOut />
          </Row>
          <Row title={t('Eliminar', 'Delete')}>
            <DeleteAccount />
          </Row>
        </div>
      </main>
      <SiteFooter lang={lang} signedIn />
    </>
  )
}
