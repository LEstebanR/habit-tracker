import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
  prismaUrl: string | undefined
}

function createPrismaClient() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
  return new PrismaClient({ adapter })
}

// En desarrollo el cliente se reutiliza entre recargas, salvo que haya cambiado
// DATABASE_URL: `next dev` recarga .env sin reiniciar.
const url = process.env.DATABASE_URL
const cached =
  globalForPrisma.prismaUrl === url ? globalForPrisma.prisma : undefined

export const prisma = cached ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
  globalForPrisma.prismaUrl = url
}
