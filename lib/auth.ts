import { cimd } from '@better-auth/cimd'
import { fetchClientMetadataResource } from '@better-auth/cimd/node'
import { mcp } from '@better-auth/mcp'
import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { jwt } from 'better-auth/plugins'
import { headers } from 'next/headers'

import { prisma } from './prisma'
import { MCP_URL } from './site'

/** El único permiso: ver y cambiar la planilla propia. */
export const MCP_SCOPE = 'habits'
const SCOPES = [MCP_SCOPE, 'offline_access']

// Google es la única forma de entrar, también para los asistentes que se
// conectan por MCP: esta app es su servidor de OAuth.
export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  socialProviders: {
    google: {
      clientId: process.env.HOYTAMBIEN_GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.HOYTAMBIEN_GOOGLE_CLIENT_SECRET ?? '',
    },
  },
  // La app no usa los tokens de Google: que en la base no se puedan leer.
  account: { encryptOAuthTokens: true },
  disabledPaths: ['/token'],
  plugins: [
    jwt({ disableSettingJwtHeader: true }),
    mcp({
      loginPage: '/entrar',
      consentPage: '/autorizar',
      resource: MCP_URL,
      scopes: SCOPES,
      // Prisma no puede guardar null en una lista: hay que declararla.
      resources: [{ identifier: MCP_URL, allowedScopes: SCOPES }],
      // Para los clientes que aún no usan Client ID Metadata Documents.
      allowDynamicClientRegistration: true,
      allowUnauthenticatedClientRegistration: true,
      clientRegistrationDefaultScopes: SCOPES,
      clientRegistrationDefaultApplicationType: 'infer',
    }),
    cimd({
      fetchClientMetadataResource,
      metadataProfile: 'mcp-2026-07-28',
    }),
  ],
})

export async function getUser() {
  const session = await auth.api.getSession({ headers: await headers() })
  return session?.user ?? null
}
