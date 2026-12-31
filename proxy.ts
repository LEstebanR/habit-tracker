import { getSessionCookie } from 'better-auth/cookies'
import { NextResponse, type NextRequest } from 'next/server'

import { asLang, isLang, localize, pickLang } from '@/lib/i18n'
import { cookieOptions, LANG_COOKIE } from '@/lib/preferences'

/** Aquí manda el idioma elegido. En lo demás, como el blog, manda la ruta. */
const OWN = /^\/es(\/(planilla|cuenta|entrar))?$/

/** Toda página vive en /es o /en, con su ruta en ese idioma. */
function route(request: NextRequest, chosen?: string) {
  const url = request.nextUrl.clone()
  const { pathname } = url
  const prefix = pathname.match(/^\/(es|en)(?=\/|$)/)?.[1]
  const own = OWN.test(localize(pathname, 'es'))
  const lang =
    prefix && !(own && isLang(chosen))
      ? asLang(prefix)
      : pickLang(chosen, request.headers.get('accept-language'))
  url.pathname = localize(pathname, lang)
  if (url.pathname !== pathname) {
    // Si depende de la persona, la respuesta no se puede guardar.
    return NextResponse.redirect(url, prefix === lang ? 308 : 307)
  }
  // Sin sesión no hay nada que consultar: la portada ya está lista en la CDN.
  if (pathname === `/${lang}/portada`) {
    url.pathname = `/${lang}`
    return NextResponse.redirect(url, 308)
  }
  if (pathname === `/${lang}` && !getSessionCookie(request)) {
    url.pathname = `/${lang}/portada`
    return NextResponse.rewrite(url)
  }
  // Las carpetas de app/[lang] llevan el nombre en español.
  const folder = localize(pathname, 'es').replace(/^\/es/, `/${lang}`)
  if (folder !== pathname && !folder.startsWith(`/${lang}/blog/`)) {
    url.pathname = folder
    return NextResponse.rewrite(url)
  }
  return NextResponse.next()
}

export function proxy(request: NextRequest) {
  const chosen = request.cookies.get(LANG_COOKIE)?.value
  const response = route(request, chosen)
  // Solo al abrir una página: lo que Next pide de fondo puede llegar tarde.
  const opens = request.headers.get('accept')?.includes('text/html')
  if (isLang(chosen) && opens) {
    const page = new URL(request.url)
    page.protocol = request.headers.get('x-forwarded-proto') ?? page.protocol
    page.host = request.headers.get('host') ?? page.host
    response.cookies.set(LANG_COOKIE, chosen, cookieOptions(page))
  }
  return response
}

export const config = {
  matcher: ['/((?!api/|mcp|_next/|apple-icon|.*\\..*).*)'],
}
