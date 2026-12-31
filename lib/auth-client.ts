import { oauthProviderClient } from '@better-auth/oauth-provider/client'
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  // Retoma el permiso de un asistente después de entrar con Google.
  plugins: [oauthProviderClient()],
})
