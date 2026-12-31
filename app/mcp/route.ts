import { requireMcpAuth } from '@better-auth/mcp'
import { createMcpHandler } from '@modelcontextprotocol/server'

import { auth, MCP_SCOPE } from '@/lib/auth'
import { createServer } from '@/lib/mcp'
import { absolute, MCP_URL } from '@/lib/site'
import { getLang, isConnected } from '@/lib/store'

const unauthorized = () =>
  Response.json(
    {
      jsonrpc: '2.0',
      error: { code: -32000, message: 'La conexión ya no está autorizada' },
      id: null,
    },
    {
      status: 401,
      headers: {
        'WWW-Authenticate': `Bearer error="invalid_token", resource_metadata="${absolute('/.well-known/oauth-protected-resource/mcp')}"`,
      },
    }
  )

const serve = requireMcpAuth(
  auth,
  async (request, claims) => {
    const userId = claims.sub
    const clientId = claims.azp
    // El token dura una hora: al desconectar un asistente deja de servir ya.
    if (
      !userId ||
      typeof clientId !== 'string' ||
      !(await isConnected(userId, clientId))
    ) {
      return unauthorized()
    }
    const lang = await getLang(userId)
    return createMcpHandler(() => createServer(userId, lang)).fetch(request)
  },
  {
    resource: MCP_URL,
    requiredScopes: [MCP_SCOPE],
    challengeScopes: [MCP_SCOPE, 'offline_access'],
  }
)

export const POST = serve
export const DELETE = serve

/** Quien abra la dirección en el navegador llega a la guía. */
export async function GET(request: Request) {
  if (request.headers.get('accept')?.includes('text/html')) {
    return Response.redirect(absolute('/conectar'), 302)
  }
  return serve(request)
}
