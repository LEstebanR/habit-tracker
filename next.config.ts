import type { NextConfig } from 'next'

const site = process.env.BETTER_AUTH_URL?.replace(/\/$/, '')
const OLD_HOST = 'habit-tracker-mu-amber.vercel.app'

const nextConfig: NextConfig = {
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
