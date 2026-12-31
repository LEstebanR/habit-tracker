import { SiteFooter, SiteHeader } from '@/components/site-chrome'
import { asLang } from '@/lib/i18n'

export default async function BlogLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const lang = asLang((await params).lang)
  return (
    <>
      <SiteHeader lang={lang} />
      <main>{children}</main>
      <SiteFooter lang={lang} />
    </>
  )
}
