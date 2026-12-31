#!/bin/sh
# Solo los deploys de producción migran la base de datos.
set -eu

if [ "${VERCEL_ENV:-}" = "production" ]; then
  bunx prisma migrate deploy
fi

exec bun run build
