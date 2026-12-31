import { NextResponse, type NextRequest } from 'next/server'

import { asLang, localize, pickLang } from '@/lib/i18n'
import { LANG_COOKIE } from '@/lib/preferences'

/** Toda página vive en /es o /en, con su ruta en ese idioma. */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone()
  const { pathname } = url
  const prefix = pathname.match(/^\/(es|en)(?=\/|$)/)?.[1]
  const lang = prefix
    ? asLang(prefix)
    : pickLang(
        request.cookies.get(LANG_COOKIE)?.value,
        request.headers.get('accept-language')
      )
  url.pathname = localize(pathname, lang)
  if (url.pathname !== pathname) {
    // Sin idioma la respuesta depende de la persona: no se puede guardar.
    return NextResponse.redirect(url, prefix ? 308 : 307)
  }
  if (pathname === '/en/connect') {
    url.pathname = '/en/conectar'
    return NextResponse.rewrite(url)
  }
}

export const config = {
  matcher: ['/((?!api/|mcp|_next/|apple-icon|.*\\..*).*)'],
}
