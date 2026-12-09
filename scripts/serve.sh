#!/bin/bash
cd /app/naija-decides
export DATABASE_URL="file:./dev.db" SESSION_SECRET="local-test-secret" ADMIN_EMAIL="admin@naijadecides.test" NEXT_PUBLIC_APP_URL="http://localhost:3000"
exec node node_modules/next/dist/bin/next start -p 3000
