#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."

docker compose config --quiet
docker compose --profile test up -d --wait db-test
docker compose --profile test run --rm -T app-test php artisan test --env=testing
docker compose run --rm --no-deps -T app vendor/bin/pint --test
docker compose run --rm --no-deps -T node npm ci
docker compose run --rm --no-deps -T node npm run typecheck
docker compose run --rm --no-deps -T node npm run test
docker compose run --rm --no-deps -T node npm run build
