import { auth } from '@/lib/auth'

// Los clientes MCP descubren aquí cómo pedir permiso.
const serve = (request: Request) => auth.handler(request)

export { serve as GET, serve as HEAD }
