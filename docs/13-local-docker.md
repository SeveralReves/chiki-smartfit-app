# 13 — Desarrollo local con Docker Compose y PostgreSQL

**Confirmado por Gabriel (13/12/2026):** desarrollo con Docker, sin PHP local, y PostgreSQL. El host WSL solo necesita Docker operativo, Git y Bash. Node y Composer también se ejecutan en contenedores para reproducibilidad. Esto no determina todavía el hosting de producción. El paso 00 debe crear y validar la configuración real, no asumir que ya existe.

## Inventario y bootstrap (paso 00)

```bash
cd ~/Projects/chikilentes
docker version
docker compose version
docker compose ls
ls -la
# Identificar raíces de las demos y de la app antes de escribir.
```

Si no hay Laravel, preparar un directorio nuevo `smartfit-app` (nombre sugerido) e inicializar desde una imagen PHP/Composer compatible, con extensiones y UID/GID del usuario. No ejecutar `composer create-project` en el host; si el directorio contiene el kit, generar Laravel en un temporal vacío y fusionar archivos sin sobrescribir. Si existe app o Compose, adaptarlos en lugar de regenerarlos. No tocar los dos repositorios originales. Consultar documentación de Laravel/Filament y manifests reales, fijar versiones soportadas de PHP, Composer, Node y PostgreSQL (tags versionados, lockfiles; no `latest`). Si el repo ya usa Sail, conservarlo y adaptar los nombres de servicios/comandos documentados aquí; no montar dos stacks.

## Diseño Compose propuesto (validar y adaptar)

| Servicio | Función |
|---|---|
| `app` | PHP, extensiones (incluidas `pdo_pgsql`, las requeridas por Laravel/Filament y Composer), Composer y servidor HTTP de desarrollo. UID/GID de WSL, bind mount del código. PHP-FPM+Nginx separado si se decide; no necesario para el primer gate. |
| `node` | Node/npm, Vite, Vue, Sass, TypeScript y pruebas frontend. Servicio/comandos para build y hot reload; dependencias Linux aisladas del host. |
| `db` | PostgreSQL de desarrollo, volumen persistente propio, `pg_isready`/healthcheck y acceso por DNS interno. |
| `db-test` | PostgreSQL independiente, misma versión mayor que `db`, usuario/contraseña/base distintos, sin datos dev; arranque solo para tests si se usa profile. |
| `browser` (según necesidad) | Playwright y navegadores compatibles con su versión de paquete, sin requerir instalación del navegador de test en host. |

No añadir Redis, servicios de email, proxy o colas sin justificación. Proyecto Compose con nombre propio, puertos parametrizables; publicar HTTP/Vite a loopback por defecto (por ejemplo 8080 y 5173 si libres). DB sin puerto público; si se necesita DBeaver/pgAdmin local, mapear solo a `127.0.0.1` y puerto no ocupado. Configurar Vite/HMR y CORS con origen local real. No montar el socket Docker en los servicios. No compartir volumes con otros proyectos. `depends_on`/healthcheck o espera explícita antes de migrar. `vendor` y `node_modules` deben persistir entre ejecuciones sin conflictos de plataforma ni permisos. No usar `chmod 777` ni correr Composer/npm como root sobre un bind mount. No usar `.env` de demos. `.env` y `.env.testing` reales fuera de Git; ejemplos sin secretos, `.dockerignore` excluye secretos y datos.

## PostgreSQL y configuración Laravel

Ejemplo de variables locales (ajustar a Compose; no son secretos reales):

```dotenv
DB_CONNECTION=pgsql
DB_HOST=db
DB_PORT=5432
DB_DATABASE=smartfit
DB_USERNAME=smartfit
DB_PASSWORD=<local-secret>
```

Dentro de Docker, `DB_HOST=db` resuelve el servicio de desarrollo. Para tests, crea `.env.testing` con `APP_ENV=testing`, `DB_CONNECTION=pgsql`, `DB_HOST=db-test`, `DB_DATABASE=smartfit_test` y credenciales separadas. La guarda de Laravel comprueba entorno, driver, host, base, usuario y ausencia de URLs heredadas o configuración en caché. Después verifica la identidad devuelta por PostgreSQL y aplica las migraciones pendientes en la base de pruebas. Cada prueba revierte sus escrituras mediante una transacción. Conserva `db-test/smartfit_test` para la suite y usa la instancia efímera para sembrar datos de revisión manual. [Instancia de revisión del paso 01](05-data-and-permissions.md#revisión-manual-con-datos-sintéticos).

## Comandos de desarrollo

`compose.yaml` usa el proyecto `chiki-smartfit`. `app` y `db` están en su red de desarrollo. El perfil `test` usa `app-test` y `db-test` en una red interna independiente. PostgreSQL carece de puertos publicados. HTTP expone `127.0.0.1:8000` por indicación de Gabriel. Vite usa `127.0.0.1:5173`. El código, `vendor` y `node_modules` quedan en el directorio de WSL con el UID/GID configurado.

```bash
# Solo en una copia nueva, antes de iniciar PostgreSQL. Conserva los .env existentes.
umask 077
cp -n .env.example .env
cp -n .env.testing.example .env.testing
```

En `.env`, asigna a `DB_PASSWORD` y `DB_TEST_PASSWORD` dos valores aleatorios distintos antes de arrancar las bases. Actualiza `LOCAL_UID` y `LOCAL_GID` con `id -u` e `id -g` si difieren del ejemplo. Estas credenciales deben conservarse mientras se usen los volúmenes. Compose solo entrega `DB_TEST_PASSWORD` a los servicios del perfil `test`. La guarda usa la configuración de `.env.testing`; si se pierde ese archivo o se desvía una conexión, las pruebas se detienen antes de migrar.

```bash
docker compose config --quiet
docker compose build app
docker compose run --rm --no-deps app composer install
docker compose run --rm --no-deps app php artisan key:generate
docker compose run --rm --no-deps app php artisan key:generate --env=testing
docker compose run --rm --no-deps app php artisan filament:assets
docker compose run --rm --no-deps node npm ci
docker compose run --rm --no-deps node npm run build
docker compose up -d --wait app db
docker compose exec -T db psql -U smartfit -d smartfit -c 'select current_database(), current_user;'
docker compose exec app php artisan migrate:status
docker compose exec app php artisan migrate
docker compose exec app php artisan make:filament-user
```

Genera las claves de Laravel una sola vez. Antes de la primera migración, `migrate:status` puede indicar que la tabla de migraciones aún no existe. Las cuentas creadas mediante `make:filament-user` requieren habilitación explícita. Para habilitar la cuenta administradora que acabas de crear en desarrollo local, abre Tinker con un directorio de configuración escribible:

```bash
docker compose exec -e XDG_CONFIG_HOME=/tmp/smartfit-psysh app php artisan tinker
```

Dentro de Tinker, ejecuta lo siguiente con el correo elegido.

```php
App\Models\User::query()->where('email', '<correo-local-creado>')->firstOrFail()
    ->forceFill(['role' => App\Enums\UserRole::Admin, 'active' => true])->save();
```

Desde Windows abre `http://localhost:8000/` para la página técnica y `http://localhost:8000/admin` para iniciar sesión.

```bash
# Checks de integración PostgreSQL, Pint, frontend y build desde sus contenedores
bash scripts/check-bootstrap.sh

# Recarga de Vite opcional, después de instalar con npm ci
docker compose up -d node

# Estado, diagnóstico y parada local
docker compose --profile test ps
docker compose --profile test logs --tail=50 app node db db-test
docker compose --profile test stop
```

Si 8000 está ocupado, cambia `APP_PORT` y `APP_URL` juntos. Para un conflicto de Vite, ajusta `VITE_PORT`. Abre la app con `localhost`, que coincide con el origen configurado en Vite. Si npm o Composer no pueden escribir, verifica el propietario de `node_modules`, `vendor` y `storage` y el UID/GID de `.env`.

Si desarrollas con Vite y todavía no compilaste después de instalar dependencias, prepara los archivos locales de cámara una vez con `docker compose run --rm --no-deps node npm run prepare:measurement`. El comando descarga el modelo oficial versionado, verifica su SHA-256 y copia el WASM desde el paquete fijado. `npm run build` ya ejecuta esa preparación. Sirve el directorio `public/smartfit/measurement/` junto al build.

Los E2E en contenedor usarán el DNS interno de la app, fixtures sintéticos y un adaptador de cámara determinista. La cámara física se prueba en el navegador de Windows mediante localhost o desde móvil mediante HTTPS confiable en un entorno autorizado. Los puertos de Compose se publican en loopback. La verificación de cámara y adaptación visual corresponden a sus pasos respectivos.

Para comprobar persistencia local, reinicia `db` con `docker compose restart db`, espera que vuelva a `healthy` y abre de nuevo el panel con el usuario creado. Para un ensayo de exportación con la base de pruebas sintética, usa una base nueva dentro de `db-test`. Si `createdb` indica que el nombre ya existe, el encadenamiento detiene la restauración.

```bash
backup_dir=$(mktemp -d)
docker compose --profile test exec -T db-test pg_dump -U smartfit_test -Fc \
  -d smartfit_test > "$backup_dir/smartfit-test.dump" &&
docker compose --profile test exec -T db-test createdb -U smartfit_test smartfit_restore_check &&
docker compose --profile test exec -T db-test pg_restore -U smartfit_test \
  --exit-on-error -d smartfit_restore_check < "$backup_dir/smartfit-test.dump"
```

No ejecutar `docker compose down -v`, `docker system prune`, `migrate:fresh` ni restauraciones destructivas sobre el entorno dev sin autorización y respaldo. No cambiar configuración global de Docker ni detener contenedores ajenos.

## Staging en VPS detrás de Caddy

El staging usa `compose.staging.yaml` y `Dockerfile.staging`; no cambia el Compose local. La imagen compila Vue/SCSS y prepara los binarios versionados de MediaPipe durante el build. PHP-FPM y Nginx comparten el código de la imagen, Nginx publica solo `127.0.0.1:8086`, y PostgreSQL no publica puertos. App y PostgreSQL usan la red interna; Nginx también pertenece a una red bridge de borde para que Docker instale el puerto publicado. Caddy conserva y reenvía el esquema original HTTPS por FastCGI; Laravel confía en esos encabezados dentro de la red aislada. Los volúmenes de staging tienen nombres propios y no se comparten con desarrollo ni con otros proyectos.

En el VPS, clona `develop` en `/srv/chiki-smartfit`, crea `/srv/chiki-smartfit/.env` con modo `0600` y configura `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://chikismartfit.svrdatatech.lat`, una `APP_KEY` persistente, `DB_CONNECTION=pgsql`, `DB_HOST=db`, `DB_PORT=5432`, `DB_DATABASE=smartfit_staging`, `DB_USERNAME=smartfit_staging`, una contraseña aleatoria para `DB_PASSWORD`, `SESSION_DRIVER=database`, `SESSION_SECURE_COOKIE=true` y `SMARTFIT_MEASUREMENT_CALIBRATION_ENABLED=true`. No usar datos reales en este staging. Para la primera generación de clave, deja `APP_KEY=` vacío y ejecuta `docker compose -f compose.staging.yaml run --rm app php artisan key:generate --show`; copia el resultado al archivo.

```bash
cd /srv/chiki-smartfit
docker compose -f compose.staging.yaml config --quiet
docker compose -f compose.staging.yaml build
docker compose -f compose.staging.yaml up -d db
docker compose -f compose.staging.yaml run --rm app php artisan migrate --force
docker compose -f compose.staging.yaml up -d
docker compose -f compose.staging.yaml ps
curl --fail http://127.0.0.1:8086/up
```

El primer `migrate --force` solo aplica migraciones pendientes en la base nueva de staging; nunca usar `migrate:fresh`. Añade a `/etc/caddy/Caddyfile` `chikismartfit.svrdatatech.lat { reverse_proxy 127.0.0.1:8086 }`, valida con `sudo caddy validate --config /etc/caddy/Caddyfile` y recarga con `sudo systemctl reload caddy`. Comprueba HTTPS, `/up`, página principal y `/admin/login`. Si una actualización de imagen requiere nuevas migraciones, revisa primero el diff y haz backup antes de migrar. No ejecutar `down -v` ni borrar volúmenes para actualizar.

El Compose no configura backups, correo, colas, rotación de logs ni política de retención. El staging sirve para revisión técnica con datos sintéticos y no constituye entrega ni aceptación contractual. El acceso de administración y la revisión de cámara en dispositivos siguen siendo gates manuales.

## Gate de aceptación 00

- Compose válido y servicios healthy, versiones registradas y locks conservados, ninguna instalación PHP/Composer/Node/DB en host.
- Laravel/Filament abren en navegador host, login local funciona, Vite/Vue/SCSS/BEM se compilan y no se instala Tailwind para front público.
- PostgreSQL dev con migrations correctas; test independiente comprobado mediante consulta `current_database()` y guarda que impide apuntar al entorno dev; pruebas de conexión/integración y build verdes.
- Demos importadas desde fuentes verificadas; inventarios visual y tecnológico, sin modificar originales. No iniciar funcionalidades antes de que Gabriel apruebe.
- Reportar comandos exactos y resultados reales en `docs/PROGRESS.md`, versiones en DECISIONS, riesgos/pendientes y pasos reproducibles. No marcar DONE si Docker o pruebas no han corrido en su equipo.
