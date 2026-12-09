#!/bin/bash
set -u
for i in 1 2 3 4; do
  echo "db push attempt $i"
  if npx prisma db push --skip-generate; then ok=1; break; fi
  sleep 8
done
[ "${ok:-0}" = "1" ] || { echo "db push failed"; exit 1; }
for i in 1 2 3; do
  echo "seed attempt $i"
  if node prisma/seed.mjs; then exit 0; fi
  sleep 6
done
echo "seed failed"; exit 1
