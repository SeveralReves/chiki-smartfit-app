# 02 — Arquitectura técnica (decisión inicial)

## Stack
Laravel monolito, Filament admin, Blade SSR, Vue 3 + TypeScript en islas (wizard, captura, selección interactiva), Vite y Dart Sass, CSS BEM propio. DB relacional: **PostgreSQL**, con versión mayor fijada tras verificar entorno. Desarrollo exclusivamente en Docker Compose; misma versión mayor de PostgreSQL en integración/CI y DB test separada. No usar SQLite/MySQL como sustituto. No SPA, API separada ni Redis por defecto. MediaPipe Tasks Vision local, Canvas para dibujar puntos, no API pagada por medición. Verificar versión, licencia, modelos/WASM y compatibilidad; self-host de assets versionados si viable. GSAP únicamente si ya está en demo y mejora el movimiento; usar prefers-reduced-motion. Filament incorpora estilos y dependencias propias; **front público sin Tailwind**. Para el admin usar colores/branding/API del panel y SCSS aislado para piezas custom, sin utilidades Tailwind propias.

## Instalación segura (hacer después de inspección)
El paso 00 debe configurar Docker Compose, extensiones PHP (incluyendo `pdo_pgsql`), Composer en el contenedor PHP, Node en su contenedor y PostgreSQL con volumen persistente. No se instala PHP/Composer/Node/DB en el host. Ver `docs/13-local-docker.md` para inicialización, aislamiento y comandos. No reinstalar Laravel si ya existe.

```bash
# Host WSL: inventario, no instalación de PHP local
 docker version
 docker compose version
 git --version
# Una vez creado y arrancado Compose (nombres propuestos)
 docker compose exec app php -v
 docker compose exec app composer --version
 docker compose exec app composer show laravel/framework
 docker compose run --rm node node -v
 docker compose run --rm node npm -v
```
Elegir PHP/Laravel/Filament/Livewire/Node según compatibilidad real de los manifests, locks y documentación oficial. Registrar versiones exactas e imágenes en ADR. No forzar `--ignore-platform-reqs`, ni actualizar paquetes sin necesidad. Instalar Filament y Vue/Sass/TS y herramientas de test en contenedores; los comandos npm se ejecutan desde `node`. Configurar scripts `test`, `typecheck`, `test:e2e` y `build`, según herramientas existentes. Instalar MediaPipe en paso 03. Pint y Pest/PHPUnit según starter. No instalar Tailwind público. Cámara en localhost o HTTPS; Vite dev server solo local.

## Estructura objetivo
```
app/
  Domain/SmartFit/           # solo separar cuando tenga sentido; servicios de recomendación/versionado
  Actions/SmartFit/          # CreateFitCase, ReviewFitCase, ResolveWhatsAppRoute
  Enums/
  Models/
  Policies/
  Http/Controllers/SmartFit/
  Http/Requests/SmartFit/
  Filament/Resources/        # cases, branches, advisers/users, destinations, catalog
  Filament/Widgets/          # resumen operativo simple, si aporta al mock
resources/
  views/layouts/smartfit.blade.php
  views/components/smartfit/
  views/smartfit/            # home, wizard, confirmation, privacy
  js/smartfit/
    main.ts                 # monta islas solo donde exista data-island
    islands/                # FitWizard.vue, CameraCapture.vue, etc.
    measurement/            # pure functions, camera/model adapter, types
    api/                    # CSRF, validación de respuesta, errores tipados
  scss/
    smartfit.scss           # entrypoint público
    tokens/_colors.scss
    tokens/_typography.scss
    base/                   # reset scoped, typography
    components/             # BEM: hero, choice-card, wizard, capture, etc.
    pages/
    admin.scss              # opcional, aislado y sin reset global
routes/web.php
storage/app/private/         # fotos autorizadas (no public disk)
tests/Feature/SmartFit/
tests/Unit/SmartFit/
# tests frontend/e2e según config, fuera de demo/
docs/
demo/
AGENTS.md
```
No es obligatorio crear directorios vacíos ni duplicar lógica en Domain y Actions. Registrar decisiones reales y evitar abstraer por adelantado. Vite: usar plugin Laravel y plugin Vue, inputs `resources/js/smartfit/main.ts` y `resources/scss/smartfit.scss`, Blade `@vite([...])`, sin incluir entrypoints públicos en el panel. Sass con `@use`/`@forward`; componentes nombrados en inglés, BEM. Para datos de Blade usar `Js::from` o serialización segura; no interpolar HTML de usuarios. No montar Vue sobre nodos que Filament/Livewire controlan.

## Diseño de límites
Servidor controla persistencia, consentimiento, autorización, asignación, catálogo y recomendación de reglas. Navegador captura/calibra y envía un DTO versionado con unidades/estado y foto estática autorizada; no tratar inputs del cliente como verdad clínica. Cámara y MediaPipe cargan bajo demanda; stop de tracks al abandonar. No guardar video continuo, landmarks completos ni identificadores biométricos. La calibración es un módulo puro testeable; contrato DTO validado en backend, tests de borde en ambos.

## Entorno
`.env.example` sin secretos; PostgreSQL local aislado y servicio PostgreSQL de test separado, con credenciales y volúmenes independientes; storage privado, `APP_DEBUG=false` en producción, URL HTTPS, mail/colas solo si hay uso real. Configurar variables propias con `config/smartfit.php`, sin llamar `env()` fuera de config. URLs/rutas y destinos editables por administración, nunca WhatsApp de ejemplo en prod. Repositorio privado, no adjuntar documentos fiscales. Guardar documentación de despliegue y licencias de assets.

Referencias técnicas a consultar según versión instalada: https://laravel.com/docs/vite ; https://filamentphp.com/docs/5.x/introduction/installation ; https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker ; https://developers.google.com/edge/api/mediapipe/js/tasks-vision.facelandmarker .
