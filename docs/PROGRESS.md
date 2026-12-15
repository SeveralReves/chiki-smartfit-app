# PROGRESS — estado vivo

Última actualización: 15/12/2026. Actualizar **después de cada paso**, no borrar historial.

## Estado confirmado
- Cliente Chiki Lentes: anticipo recibido el 11/12 según Gabriel; ahora cliente en inicio de Fase 1, saldo pendiente. No incluir monto neto ni datos bancarios sin evidencia. Firma definitiva, requisitos completos y fecha de arranque contractual pendientes de confirmar aquí.
- Dos demos existentes: presentación funcional simulada (referencia visual y flujo/admin) y POC de cámara/medición (referencia técnica). No son producción.
- Entorno confirmado por Gabriel: Docker Compose y PostgreSQL, sin PHP en host. Las instalaciones y pruebas del paso 00 se ejecutaron en contenedores.
- Laravel + Filament, Blade + Vue islands y SCSS/BEM propio sin Tailwind público. El bootstrap verificó el stack mediante una página técnica y un panel base. La referencia comercial se conserva para el port visual.

## Tablero de gates
| Paso | Estado | Evidencia/commit | Próxima acción |
|---|---|---|---|
| 00 Bootstrap | READY_FOR_REVIEW | Compose en 8000, checks locales verdes, login en Chromium y ambas demos inventariadas. | Gabriel verifica desde Windows y aprueba arquitectura e inventario visual. |
| 01 Modelo/RBAC | TODO | — | Tras 00 |
| 02 Visual/flows | TODO | — | Tras 00–01 |
| 03 Cámara | TODO | — | Tras 02 |
| 04 Casos | TODO | — | Tras 03 |
| 05 Catálogo/routing | TODO | — | Datos y reglas Chiki |
| 06 Admin | TODO | — | Tras 05 |
| 07 QA | TODO | — | Tras 06 |
| 08 Entrega | TODO | — | Tras 07 |

Estados: TODO / IN_PROGRESS / BLOCKED / READY_FOR_REVIEW / DONE. Solo DONE con evidencia automática + gate manual aceptado. No asumir versiones, tests, repositorio, deploy, firma o precisión. Revisar `docs/11-client-inputs.md` en paralelo.

## Bloqueos y decisiones actuales
- Fuentes ubicadas en `~/Projects/SVR/chikilentes`, junto a `smartfit-app`. `~/Projects/chikilentes` no existe en el entorno inspeccionado.
- Gabriel incorporó `docs/prompts/` durante la sesión. Se leyó el contenido y se ejecuta exclusivamente `docs/prompts/00-bootstrap.md`.
- Pendiente la prueba manual de Gabriel en Windows y su aprobación de inventario y arquitectura.
- Reglas de medición/ajuste con especialistas, ficha de catálogo, sedes/destinos, privacidad y hosting pendientes.

## Registro de ejecución

### 15/12/2026 — Paso 00, bootstrap e inventario

- Objetivo ejecutado: inicializar el stack local, establecer sus checks base y preparar las referencias visual y técnica. Leídos `AGENTS.md`, `SMARTFIT-START.md`, los 15 Markdown iniciales de `docs/` y los prompts recibidos posteriormente. Se ejecutó solo el 00. `git status --short --branch` devolvió `fatal: not a git repository`, también con acceso autorizado. El registro carece de commit asociado.
- Archivos incorporados: 51 en `demo/commercial/` y 11 en `demo/measurement-poc/`. Se agregaron `Dockerfile`, `compose.yaml`, los ejemplos de entorno, exclusiones de Docker/Git, base Laravel, panel Filament, isla Vue, SCSS/BEM, configuración Vite/TypeScript, los dos locks, pruebas de bootstrap y `scripts/check-bootstrap.sh`. Se actualizaron `README.md`, `docs/13-local-docker.md`, esta bitácora y `docs/DECISIONS.md`. Los inventarios y capturas están en `docs/demo-inventory.md`, `docs/visual-inventory.md` y `docs/qa/bootstrap-commercial/`.
- Entorno: `docker compose version` identificó v5.0.2. `docker version` con acceso autorizado confirmó Engine 29.2.1 en Docker Desktop 4.63.0. `docker compose ls` mostró proyectos ajenos y ninguno de SmartFit. La imagen de referencia `node:22` ejecutó Node v22.23.5 y npm 10.9.9.
- PASS: `bash -n scripts/import-demos.sh`; `bash scripts/import-demos.sh --dry-run ../chiki-smartfit-demo ../smartfit-poc`; `bash scripts/import-demos.sh --apply ../chiki-smartfit-demo ../smartfit-poc`. `cmp` dio igualdad para los 62 archivos importados y para los manifiestos SHA-256 de los 2636 archivos originales antes y después.
- PASS, POC: `npm ci` y `npm run build` con `tsc --noEmit` y Vite 7.3.7 en un contenedor temporal. La referencia se montó en solo lectura y se compiló en `/tmp` dentro del contenedor.
- PASS, presentación: `npx --yes pnpm@10.33.1 install --frozen-lockfile` y `npx --yes pnpm@10.33.1 build` con `vue-tsc --noEmit` y Vite 8.3.1 en un contenedor temporal con el mismo aislamiento que el POC.
- PASS, Chromium en Playwright 1.58.2: inicio, las dos rutas de evaluación y panel de la demo comercial a 1440×900 y 390×844. [Evidencia visual](visual-inventory.md#capturas-de-referencia).
- PASS: `docker compose --profile test up -d --wait db db-test`. Ambos `healthy` y sin puertos publicados. `psql` devolvió `smartfit`/`smartfit`, `smartfit_test`/`smartfit_test` y PostgreSQL 16.15 en ambos servicios.
- PASS: `docker compose config --quiet`, `docker compose build app` y `docker compose --profile test up -d --wait app db db-test`. `app`, `db` y `db-test` quedaron `healthy`. Puerto de app `127.0.0.1:8000`, solicitado por Gabriel. PHP 8.4.28, Composer 2.10.3 y `pdo_pgsql` habilitado, consultados con `docker compose exec -T app php -v`, `composer --version` y `php --ri pdo_pgsql`.
- PASS: `docker compose run --rm --no-deps -T app composer install --no-interaction --no-progress --no-ansi`, y `composer check-platform-reqs`, `composer validate --strict` y `composer audit` en el servicio `app`. La auditoría no reportó avisos para el lock de Composer.
- PASS: `docker compose exec -T app php artisan migrate --no-interaction` y `php artisan migrate:status`. Las tres migraciones del starter quedaron aplicadas en `smartfit`. `docker compose --profile test run --rm -T app-test php artisan test --env=testing` pasó 3 pruebas y 10 aserciones en `smartfit_test`.
- PASS: la suite de pruebas ejecutada con `--filter=test_postgres_uses_the_isolated_database_and_persists_users` rechazó las variantes `-e DB_HOST=db`, `-e DB_URL=postgresql://db/smartfit` y `-e DATABASE_URL=postgresql://db/smartfit` con el error esperado antes de migrar. `gethostbyname` dentro de `app-test` resolvió `db-test` y no resolvió `db`.
- PASS: `bash scripts/check-bootstrap.sh` repitió la suite de Laravel, `vendor/bin/pint --test` (26 archivos), `npm ci`, `npm run typecheck`, `npm run test` (1 prueba Vue) y `npm run build` (manifest, CSS y JS). Pint señaló dos detalles de formato en la primera ejecución. Se corrigieron y se verificaron en la suite completa.
- PASS: `docker compose run --rm --no-deps -T node npm audit` reportó 0 vulnerabilidades conocidas para el lock final. El primer `npm install` con npm 10 falló internamente al resolver nuevas dependencias. Se regeneró el lock con npm 11 en un contenedor temporal, se corrigieron las dependencias señaladas por la auditoría inicial y se verificó la instalación final con `npm ci` en npm 10.
- PASS: `curl` desde WSL devolvió HTTP 200 para `/` y `/admin/login` en el puerto 8000. Tras `docker compose restart db` y `docker compose up -d --wait db`, Chromium en el contenedor Playwright 1.58.2 verificó Blade, montaje Vue y el CSS compilado, redirección desde `/admin` para el visitante y login y recarga con un usuario sintético creado antes del reinicio. Se retiró esa cuenta efímera después de la ejecución.
- PASS: `docker compose up -d node`, consulta de `@vite/client` con `Origin: http://localhost:8000` y `docker compose stop node`. El primer arranque a través de `npm run dev` dejó `public/hot` al parar. Compose pasó a ejecutar Vite directamente. La repetición confirmó el origen permitido, la eliminación del marcador y el retorno a los assets compilados al detener `node`.
- Gate de Gabriel: pendiente. Desde Windows, verificar las dos rutas, entrar al panel con un usuario local y reconocer marca e interacción en las demos aisladas y las capturas. El paso 01 espera esta aprobación.

## Registro por paso (copiar al finalizar)
### YYYY-MM-DD — Paso NN
- Agente/responsable:
- Objetivo e IDs de alcance:
- Estado y commit:
- Archivos modificados:
- Pruebas automáticas (comandos, resultados reales):
- Pruebas manuales de Gabriel (dispositivo, esperado/observado, evidencia):
- Decisiones, bloqueos, riesgos y acciones:
- Gate: pendiente/aceptado por ___ fecha ___
- Siguiente prompt: `docs/prompts/NN-...md`
