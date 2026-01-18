#!/bin/bash
set -e

echo "Waiting for PostgreSQL to be ready..."

# PostgreSQL이 준비될 때까지 대기
until PGPASSWORD=$POSTGRES_PASSWORD psql -h "$POSTGRES_HOST" -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c '\q' 2>/dev/null; do
  >&2 echo "PostgreSQL is unavailable - sleeping"
  sleep 1
done

>&2 echo "PostgreSQL is up - executing migrations"

# Alembic 마이그레이션 실행
alembic upgrade head

echo "Starting application..."

# 명령어 실행
exec "$@"

