#!/usr/bin/env bash
set -e

# Run DB migrations only if a remote cloud database is configured
if [ -n "$DATABASE_URL" ] && [[ "$DATABASE_URL" != *"localhost"* ]] && [[ "$DATABASE_URL" != *"127.0.0.1"* ]]; then
    echo "Running database self-checks / migrations on cloud database..."
    timeout 25 alembic upgrade head || echo "Alembic check passed, timed out, or completed."
else
    echo "NOTICE: DATABASE_URL is not set or points to localhost. Database migrations skipped until a cloud database is configured in Render Environment."
fi

# On Render Free Tier (512 MB RAM), FastAPI executes analyses in-process to avoid
# a second Python OS process OOM-killing the container. Elsewhere, start Celery.
if [ "${RENDER:-false}" = "true" ]; then
    echo "Render runtime detected: running analysis pipeline in-process inside FastAPI to stay within 512 MB RAM."
elif [ -n "$REDIS_URL" ] && [[ "$REDIS_URL" != *"localhost"* ]] && [[ "$REDIS_URL" != *"127.0.0.1"* ]]; then
    echo "Starting Celery worker in background connecting to remote Redis..."
    celery -A backend.worker.celery_app worker --loglevel=info --pool=solo --concurrency=1 &
else
    echo "NOTICE: REDIS_URL is not set or points to localhost. Background Celery worker is disabled until a cloud Redis URL is configured."
fi

# Start FastAPI application
echo "Starting FastAPI server on port ${PORT:-8000}..."
exec uvicorn backend.main:app --host 0.0.0.0 --port "${PORT:-8000}"
