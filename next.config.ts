import type { NextConfig } from 'next'

const site = process.env.BETTER_AUTH_URL?.replace(/\/$/, '')
const OLD_HOST = 'habit-tracker-mu-amber.vercel.app'

/**
 * Todo sale de este dominio. Los scripts en línea se permiten porque Next los
 * usa en las páginas estáticas; un nonce obligaría a generarlas en cada visita.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

const HEADERS = {
  // `next dev` necesita eval y websockets.
  ...(process.env.NODE_ENV === 'production' && {
    'Content-Security-Policy': CSP,
  }),
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: Object.entries(HEADERS).map(([key, value]) => ({
          key,
          value,
        })),
      },
    ]
  },
  async redirects() {
    // Solo donde ya se usa el dominio propio, para no redirigir en círculo.
    if (!site?.endsWith('//habitos.lesteban.dev')) return []
    return [
      {
        source: '/',
        has: [{ type: 'host', value: 'habits.lesteban.dev' }],
        destination: `${site}/en`,
        permanent: true,
      },
      ...['habits.lesteban.dev', OLD_HOST].map((value) => ({
        source: '/:path*',
        has: [{ type: 'host' as const, value }],
        destination: `${site}/:path*`,
        permanent: true,
      })),
    ]
  },
}

export default nextConfig
