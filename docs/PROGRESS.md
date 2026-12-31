# PROGRESS — estado vivo

Última actualización: 16/12/2026. Actualizar **después de cada paso**, no borrar historial.

## Estado confirmado
- Cliente Chiki Lentes: anticipo recibido el 11/12 según Gabriel; ahora cliente en inicio de Fase 1, saldo pendiente. No incluir monto neto ni datos bancarios sin evidencia. Firma definitiva, requisitos completos y fecha de arranque contractual pendientes de confirmar aquí.
- Dos demos existentes: presentación funcional simulada (referencia visual y flujo/admin) y POC de cámara/medición (referencia técnica). No son producción.
- Entorno confirmado por Gabriel: Docker Compose y PostgreSQL, sin PHP en host. Las instalaciones y pruebas del paso 00 se ejecutaron en contenedores.
- Laravel + Filament, Blade + Vue islands y SCSS/BEM propio sin Tailwind público. El bootstrap verificó el stack mediante una página técnica y un panel base. La referencia comercial se conserva para el port visual.

## Tablero de gates
| Paso | Estado | Evidencia/commit | Próxima acción |
|---|---|---|---|
| 00 Bootstrap | DONE | Commit `fe67135`, evidencia automática del 15/12 y aprobación de Gabriel el 16/12. | Gate aceptado. |
| 01 Modelo/RBAC | DONE | PostgreSQL aislado, T09, 14 pruebas con 209 aserciones, Pint y Chromium verdes. Gabriel aprobó el 16/12. Cambios locales. | Gate aceptado. |
| 02 Visual/flows | DONE | T01, T02 y T15 en Chromium, 16 pruebas Laravel, 6 Vitest y comparativa original. Gabriel aprobó el 16/12. | Gate aceptado. |
| 03 Cámara | READY_FOR_REVIEW | T03–T05 en Vitest y Chromium. MediaPipe local comprobado con fotograma sintético. | Gabriel verifica cámara y referencia en sus dispositivos. |
| 04 Casos | TODO | — | Tras 03 |
| 05 Catálogo/routing | TODO | — | Datos y reglas Chiki |
| 06 Admin | TODO | — | Tras 05 |
| 07 QA | TODO | — | Tras 06 |
| 08 Entrega | TODO | — | Tras 07 |

Estados: TODO / IN_PROGRESS / BLOCKED / READY_FOR_REVIEW / DONE. Solo DONE con evidencia automática + gate manual aceptado. No asumir versiones, tests, repositorio, deploy, firma o precisión. Revisar `docs/11-client-inputs.md` en paralelo.

## Bloqueos y decisiones actuales
- Fuentes ubicadas en `~/Projects/SVR/chikilentes`, junto a `smartfit-app`. `~/Projects/chikilentes` no existe en el entorno inspeccionado.
- Gabriel aprobó el gate 00 el 16/12.
- Gabriel aprobó el gate 01 el 16/12 tras la prueba con cuentas sintéticas. El [procedimiento de revisión](05-data-and-permissions.md#revisión-manual-con-datos-sintéticos) queda disponible para repetirla.
- Gabriel autorizó el logo, patrón y retratos ficticios originales para desarrollo y revisión visual del paso 02 y aprobó el gate visual el 16/12. La [comparativa](qa/visual-flows/README.md) conserva la evidencia.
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
- Cierre del 16/12/2026. Gabriel respondió «Sí, apruebo el paso 00» al confirmar el gate de Windows, inicio de sesión, demos, inventario y arquitectura. No se adjuntó captura nueva.

### 16/12/2026 — Paso 01, modelo y autorización

- Objetivo. Modelo mínimo y autorización para F1-05, base de F1-04, F1-06, F1-07 y F1-08. Repositorio limpio al inicio en `develop` y base del bootstrap en `fe67135`. Las dos referencias se verificaron en `demo/`.
- Archivos. Migraciones nuevas en `database/migrations/`, modelos y scopes en `app/Models/`, enums en `app/Enums/`, DTOs en `app/Data/SmartFit/`, acciones en `app/Actions/SmartFit/` y policies en `app/Policies/`. Recurso mínimo en `app/Filament/Resources/FitCases/` y disco en `config/filesystems.php`. Factories sintéticas en `database/factories/`, seeder dedicado en `database/seeders/SmartFitReviewSeeder.php` y pruebas en `tests/Feature/SmartFit/` con ajustes en `tests/TestCase.php` y `tests/Feature/BootstrapTest.php`. Documentación en `docs/05-data-and-permissions.md`, `docs/13-local-docker.md`, `docs/DECISIONS.md` y esta bitácora.
- PASS. `bash scripts/check-bootstrap.sh` validó Compose, PostgreSQL aislado y `docker compose --profile test run --rm -T app-test php artisan test --env=testing` con 14 pruebas y 208 aserciones. `vendor/bin/pint --test` pasó en 71 archivos. `npm ci`, `npm run typecheck`, `npm run test` (una prueba) y `npm run build` pasaron en `node`.
- La primera suite detectó un 500 con un código alfanumérico como ID. El detalle valida el entero antes de consultar PostgreSQL y devuelve 404 para un código o un entero fuera de rango. También se ajustaron dos expectativas de prueba y Pint. T09 cubre el 404 de una acción Livewire abierta justo antes de que el caso cambie de sede y el rechazo de la misma transición desde el servicio.
- PASS. Chromium en `mcr.microsoft.com/playwright:v1.58.2-noble` verificó logins de administración y asesores A/B, redirección de visitante, listados por sede, 404 por URL directa y cambio visible a «En revisión» solo en el caso autorizado. La primera comprobación de la transición guardó el cambio en PostgreSQL pero dejó el estado anterior en el detalle. Se corrigió el refresco del registro y se repitió el recorrido en otra base efímera PostgreSQL 16.15 preparada con `php artisan migrate` y `db:seed --class=SmartFitReviewSeeder`. Se inspeccionó el esquema de revisión con `psql -c '\d fit_cases'`.
- PASS después del ajuste de Filament. `docker compose --profile test run --rm -T app-test php artisan test --env=testing` pasó 14 pruebas con 209 aserciones y `docker compose run --rm --no-deps -T app vendor/bin/pint --test` pasó los 71 archivos. `git diff --check` pasó.
- Decisiones y pendientes. Ver ADR-016–019. Las cuentas del bootstrap requieren rol y activación explícita. Los permisos operativos de revisión, los destinos y la privacidad se validan con Gabriel y Chiki antes de usar datos reales. Las migraciones se aplicaron únicamente en servicios PostgreSQL de prueba mediante `migrate`.
- Gate aceptado por Gabriel el 16/12/2026 mediante «si perfecto, aprobado» después de la revisión con las cuentas sintéticas. La aprobación corresponde al modelo mínimo y al acceso. El siguiente prompt es `docs/prompts/02-visual-flows.md`.

### 16/12/2026 — Paso 02, port visual y recorridos

- Objetivo. F1-01 y preparación de F1-02, F1-03 y F1-08. Se conservaron la composición del inicio y las rutas de la demo comercial. El inicio se renderiza en Blade y la única isla pública activa es el asistente. El port usó Sass, tipografía y activos locales con licencias de las fuentes y de los iconos.
- Archivos. `routes/web.php`, `app/Http/Controllers/SmartFit/WizardController.php`, vistas Blade en `resources/views/`, estilos en `resources/scss/`, isla y validaciones en `resources/js/smartfit/`, activos en `public/smartfit/` y `resources/scss/smartfit/`. Pruebas en `tests/Feature/`, `tests/Browser/visual-flows.cjs` y los dos archivos de Vitest. Evidencia y diferencias en [docs/qa/visual-flows](qa/visual-flows/README.md), inventario actualizado y ADR-020–021. `docs/13-local-docker.md` ya tenía un cambio al iniciar este paso y se conservó.
- PASS. `bash scripts/check-bootstrap.sh` ejecutó `docker compose --profile test run --rm -T app-test php artisan test --env=testing` con 16 pruebas y 230 aserciones y `docker compose run --rm --no-deps -T app vendor/bin/pint --test` con 73 archivos. En el servicio `node` pasaron `npm ci`, `npm run typecheck`, `npm run test` con 5 pruebas y `npm run build`. `git diff --check` pasó.
- PASS. Demo comercial preparada con `npx --yes pnpm@10.33.1 install --frozen-lockfile` y `npx --yes pnpm@10.33.1 build` en Node 22.23.5 con el original montado en solo lectura. `cmp` confirmó identidad de los cinco activos de imagen reutilizados y del patrón; `git diff` confirmó integridad del directorio `demo/` y los locks.
- PASS. `node /checks/visual-flows.cjs` en `mcr.microsoft.com/playwright:v1.58.2-noble` verificó T01, T02 y T15 a 1440×900, 390×844 y 320×844 con PostgreSQL 16.15 efímero. Se comprobó foco de teclado, errores asociados, selector con nombre largo, retroceso, retiro del consentimiento, movimiento reducido, ausencia de overflow, de llamadas a la cámara y de peticiones de escritura. `file` confirmó las dimensiones de los 13 PNG.
- PASS final. `docker compose run --rm --no-deps -T node sh -c 'npm run typecheck && npm run test'` pasó con 6 pruebas tras añadir navegación del componente en Vitest. Chromium se repitió con el script final y `curl` devolvió HTTP 200 para los recorridos en los dos puertos de revisión, 8012 y 8013.
- Ajuste tras la revisión de Gabriel. Se restauraron los efectos hover del botón y las tarjetas y el paralaje del retrato con ratón. En el asistente se distinguió la carga del módulo del mensaje disponible en `noscript` y se consolidó la carga de Vite. Pasaron `npm run typecheck`, `npm run test` (6), `npm run build`, la suite Laravel (16 pruebas y 230 aserciones) y Pint. Chromium comparó hover y paralaje, comprobó el mensaje al bloquear el módulo y abrió ambos asistentes en `localhost:8000` con Vite y en la instancia compilada de revisión.
- Ajuste de foco. Los campos de texto y el selector de ciudad muestran un contorno interior de 2 px. Se recompiló el build de revisión y se comprobó en Chromium al pasar con Tab por edad y ciudad.
- Decisiones y pendientes. El asistente usa ciudades activas y permanece en Datos si la configuración está vacía. Alias, edad opcional y marcas se mantienen en memoria. La captura tiene un estado explícito pendiente. Los textos de consentimiento, la configuración real de ciudades y el permiso de activos para el piloto se mantienen pendientes de confirmación.
- Gate visual aceptado por Gabriel el 16/12/2026. Confirmó «si se ven todo bien» al revisar los dos recorridos. El siguiente prompt es `docs/prompts/03-measurement.md`.

### 16/12/2026 — Paso 03, cámara y calibración

- Objetivo. Captura y calibración local para F1-02 y cámara para renovación F1-03, con consentimiento previo de F1-08. El registro inicia con el paso 02 aprobado y los originales del POC en solo lectura.
- Archivos. Componente `resources/js/smartfit/components/CameraCapture.vue`, integración en `FitWizard.vue`, geometría, calidad y adaptadores en `resources/js/smartfit/measurement/` y estilos en `resources/scss/smartfit/_camera.scss`. `package.json` y `package-lock.json` fijan MediaPipe. `scripts/prepare-measurement.mjs` prepara el modelo y WASM, excluidos de Git. Pruebas en `tests/Browser/measurement.cjs`, `tests/Browser/visual-flows.cjs` y Vitest. Documentación actualizada en las guías de medición y Docker y en ADR-022.
- PASS. `docker compose --profile test run --rm -T app-test php artisan test --env=testing` pasó 16 pruebas con 230 aserciones. `vendor/bin/pint --test` pasó 73 archivos. Pasaron `npm ci`, `npm run typecheck`, `npm run test` con 11 pruebas y `npm run build` con verificación SHA-256 del modelo. Los checks corrigieron dos expectativas iniciales de prueba, una coordenada de letterbox y el selector del botón Atrás.
- PASS. Chromium en `mcr.microsoft.com/playwright:v1.58.2-noble` ejecutó `node /checks/measurement.cjs`. Cámara y detector sintéticos cubrieron consentimiento, denegación y falta de cámara, referencia y espejo, marcas fuera de la imagen, retiro de confirmación, varios rostros, fallo del modelo, reintento, cancelación de una apertura pendiente y renovación. El cálculo de la prueba de navegador usa la distancia de las marcas que recibió el canvas para tener en cuenta el redondeo de eventos de puntero.
- PASS. En una sesión separada, Chromium descargó el WASM y el modelo reales desde SmartFit y ejecutó MediaPipe sobre un fotograma sintético sin rostro. El flujo rechazó la captura. `curl` confirmó HTTP 200 para ambos recorridos y los recursos en `localhost:8012`. `node /checks/visual-flows.cjs` repitió T01, T02 y T15 a 320, 390 y 1440 px. Las capturas históricas del paso 02 y los demos originales se conservaron. `git diff --check` pasó.
- Ajuste tras prueba de Gabriel. El aviso distingue ahora el rostro al borde del encuadre, el rostro pequeño y los puntos insuficientes. La guía se dibuja en las dimensiones intrínsecas de la vista previa. Pasaron TypeScript, 12 pruebas Vitest y el build publicado en 8012. Chromium comprobó el rechazo por encuadre y que MediaPipe real habilitó las marcas con un retrato ficticio frontal del proyecto.
- Prueba temporal solicitada por Gabriel. Primeros lentes oculta la tarjeta y muestra distancias proyectadas en píxeles tras una captura válida. La bandera `SMARTFIT_MEASUREMENT_CALIBRATION_ENABLED` permite recuperar la preparación y las marcas del patrón. Los milímetros siguen sujetos a una referencia física válida. Laravel pasó 17 pruebas y 232 aserciones. Pint pasó 74 archivos.
- Actualización posterior de Gabriel. Se reactivó por defecto la tarjeta ID-1 y se fijó su borde largo nominal en 85,60 mm, eliminando el campo de longitud. Se requieren dos marcas y la confirmación del formato, el mismo borde y la profundidad aproximada. Pasaron TypeScript, 12 pruebas Vitest, build, las 3 pruebas Laravel de recorridos (19 aserciones) y Pint (74 archivos). Chromium verificó la estimación en mm con el valor fijo y los controles de confirmación, además del modo opcional en píxeles con MediaPipe real. El build de revisión en 8012 quedó actualizado.
- Detección automática solicitada por Gabriel. OpenCV.js 4.10.0 propone un borde largo cuando encuentra un solo contorno compatible y conserva la confirmación y el ajuste manual. Se añadieron el módulo de detección, dos pruebas geométricas y `tests/Browser/card-detection.cjs`. Pasaron TypeScript, 14 pruebas Vitest y build. Chromium verificó OpenCV real con una tarjeta sintética, fondo vacío y dos candidatos, y repitió el recorrido completo de cámara/calibración. Se corrigió durante la prueba la inicialización del runtime Emscripten, cuya promesa se resolvía a sí misma. El build y runtime de revisión del puerto 8012 están actualizados. La detección con tarjetas físicas queda pendiente de revisión manual.
- Ajuste por detección física fallida. Se añadió búsqueda de bordes de bajo contraste y cierre de huecos pequeños, con mensajes diferenciados para captura no apta, contorno ambiguo y fallo de carga. Pasaron TypeScript, 14 pruebas Vitest, build y Chromium con tarjeta vertical sintética con textura, esquinas redondeadas y bajo contraste. El E2E de cámara comprobó además el aviso previo a buscar la tarjeta cuando aparecen varios rostros. El build del puerto 8012 quedó actualizado. La captura compartida por Gabriel se inspeccionó visualmente y no se incorporó como fixture.
- T06 manual pendiente. El entorno del agente carece de cámara física disponible. Gabriel puede usar la [instancia sintética](http://localhost:8012/evaluacion/primeros-lentes) y el [protocolo técnico](06-measurement.md#revisión-técnica-manual-de-gabriel). Quedan por validar el patrón de piloto y los puntos físicos comparables con la especialista. La revisión del paso es técnica. El paso 04 espera aprobación.

## Registro por paso (copiar al finalizar)
### 31/12/2026 — Preparación de staging VPS (fuera de los gates contractuales)
- Objetivo: habilitar una instancia sintética para la revisión de cámara del paso 03 sin declarar ese gate cerrado.
- Archivos: `Dockerfile.staging`, `compose.staging.yaml`, `docker/staging/nginx.conf`, guía de `docs/13-local-docker.md` y ADR-024.
- Diseño: PHP-FPM y Nginx en imágenes propias; assets y runtime de medición compilados en build; Nginx solo en loopback `127.0.0.1:8086`; PostgreSQL sin puerto público; volúmenes y red internos dedicados.
- Validación: `docker compose --env-file /tmp/chiki-staging-check.env -f compose.staging.yaml config --quiet` y `git diff --check` pasaron. Docker daemon no está accesible en este entorno; no se verificaron build de imágenes, arranque, migraciones ni HTTPS en el VPS.
- Incidencia del primer build reportada por Gabriel: `composer install` lanzó `package:discover` sin `storage/framework/views` y falló por ruta de caché inválida. `Dockerfile.staging` ahora crea `storage/framework/*` y `bootstrap/cache` antes de Composer. El rebuild en VPS queda pendiente.
- Incidencia del primer arranque reportada por Gabriel: la regla regex de Nginx para bloquear archivos ocultos no escapaba el punto y rechazaba también `/up`; los logs mostraron 403 al reescribir a `index.php`. Se corrigió la expresión para limitarla a segmentos que comienzan con punto. Rebuild/recreación de `web` y publicación de puerto aún pendientes de comprobar.
- Estado: preparado para revisión; no desplegado. Requiere que el commit previo de `develop` y este cambio estén en GitHub, DNS hacia el VPS, `.env` privado con `APP_KEY` persistente y revisión de Caddy. El gate 03 permanece `READY_FOR_REVIEW`.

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
