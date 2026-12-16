# 05 — Datos, estados y permisos (propuesta mínima)

Motor obligatorio PostgreSQL; validar constraints, FKs, transacciones y migrations contra la DB de test PostgreSQL, no SQLite. Decidir nombres definitivos y constraints en paso 01; crear solo lo que requiere el alcance. No diseñar CRM ni historiales comerciales aún. IDs internos y código de caso aleatorio no enumerable con unicidad y retry; código es referencia de atención, no credencial. Usar UTC en almacenamiento y zona local en visualización. Campos decimales de mm con precisión apropiada (p.ej. 2 decimales internos; mostrar redondeo orientativo), nunca floats para persistencia de dimensiones si se requiere reproducibilidad.

| Tabla sugerida | Campos clave |
|---|---|
| `cities` | id, name, active; unicidad definida por área. |
| `branches` | city_id, name, active; sin teléfonos embebidos en frontend. |
| `users`, `branch_user` | role admin/adviser (o enum/policy), active, asignaciones únicas. No permitir acceso Filament a usuarios inactivos. |
| `routing_rules` | city_id, branch_id, adviser_id nullable, whatsapp_e164, active, priority/unique explícito; fallback aprobado, trazabilidad. |
| `frame_references` | source_key/SKU unique, model, color/variant, A, DBL, temple nullable, actual_width nullable, source, active, public_url, source_updated_at; catálogo publicable explícito. |
| `fit_cases` | case_code, flow(first/renewal), child_alias, age nullable, city_id, branch_id nullable, assigned_user_id nullable, status, agreed_contact fields mínimos si aprobados, consent_version/accepted_at, submission_key hash/unique, route snapshot sin datos privados, created_at. |
| `fit_measurements` | case_id, kind, source, scale_method, unit, face_width_px, iris_distance_px, reference_length_px/mm, estimated_width_mm, estimated_iris_mm, quality_flags, algorithm_version, current_frame A/DBL/temple nullable, nominal width derivado o calculable; estimaciones originales inmutables. No landmarks crudos. |
| `case_images` | case_id, disk/key, mime, size, purpose, created_at, retention metadata; sin public URL. |
| `case_reviews` | case_id, reviewer_id, physical_face_width_mm nullable, professional_pd_mm nullable (solo si definida/medida), method, corrected/candidate A/DBL/temple, recommendation, notes, reviewed_at, decision; append-only si se corrige, no sobrescribir originales. |
| `case_frame_selections` | case_id, frame_reference_id, snapshot campos necesarios, source/model version. |

Si un único registro de medidas por caso basta, preferir simple `hasOne` y separar revisión; no crear EAV. Contacto del representante opcional depende de acuerdo. No almacenar cédula, datos clínicos, fecha completa de nacimiento, información de tarjeta de crédito, iris template, video, ubicación exacta o tracking. No meter datos reales en `demo/`, factories, seeders ni logs.

## Estados propuestos
`pending_review` (caso recibido) → `in_review` → `reviewed` (profesional confirma/corrige/declara insuficiente). `closed` opcional si Chiki valida necesidad de cierre operativo, no significa venta facturada. `pending_assignment` puede ser condición derivada sin branch/adviser; no inventar más estados. Cambios se registran con actor y timestamp; reviewed requiere resultado profesional (incluido «insuficiente»), no automatic approval. Casos no asignados visibles admin, no asesor global. Administrador puede reasignar; asesor no puede modificar sus permisos ni configurar destinos.

## Matriz RBAC
| Acción | Admin | Asesor asignado a sucursal | Asesor ajeno / anónimo |
|---|---|---|---|
| Listar/filtrar/detalle | Todos | Solo sedes permitidas | No |
| Ver foto/descargar exportación | Sí, si autorizado por regla privacidad | Solo casos permitidos y si Chiki aprueba export asesor | No |
| Registrar medidas/revisión | Sí si perfil profesional habilitado | Solo caso permitido y perfil autorizado | No |
| Asignar casos/gestionar destinos | Sí | No salvo política aprobada | No |
| Gestionar usuarios/sucursales/catálogo | Sí | No | No |
| Crear solicitud pública con consentimiento | Sí | Sí | Sí; no lectura posterior pública |

Aplicar Policy y query scopes en recursos Filament, rutas de imágenes, acciones, exports, relaciones y conteos. `canAccessPanel()` para usuarios activos, middleware/auth. Los filtros no son autorización. Probar acceso por ID directo, export, vistas/descargas, búsqueda, acción masiva, manipulación de branch, relaciones. Minimizar exports CSV (sin fotos, sin campos no necesarios), neutralizar fórmulas CSV de texto no confiable y controlar permiso. Acordar mecanismo seguro de entrega de imágenes por separado. Validar que la baja de una sede no hace accesible su historial ni borra casos automáticamente.

## Implementación revisable del paso 01

- Las migraciones amplían las tablas del bootstrap. La asignación del caso guarda operador y fecha del último cambio. Las claves compuestas vinculan la sede a la ciudad del caso y vinculan al asesor responsable con la sede.
- Los scopes `visibleTo()` de sedes, casos y registros relacionados reciben al usuario explícitamente. Aplicar el scope también cuando la consulta nace de una ciudad, con `with()`, `withCount()` o en una búsqueda. Filament lo usa en el listado, la búsqueda y el detalle por ID. La acción de iniciar revisión vuelve a autorizar en el servidor. Los casos sin sede y el historial de sedes inactivas se reservan a administración. La visibilidad por sede es independiente del asesor responsable y del permiso profesional.
- `FitCaseSubmission::VERSION` y `InitialMeasurementData::VERSION` empiezan en 1. La versión del algoritmo es un campo aparte. Las unidades se identifican por sufijos `_px` y `_mm`. El servicio de alta recibe el consentimiento explícito y guarda la versión y hora del servidor. La validación en el punto de captura, el contrato HTTP y el recálculo de estimaciones se integran en sus pasos.
- Estados disponibles `pending_review`, `in_review` y `reviewed`. La primera transición guarda actor y hora. Cada decisión profesional crea una revisión y el caso referencia la vigente. Los cambios posteriores agregan una revisión y preservan las anteriores y la medición original.
- El disco `smartfit-private` se encuentra fuera de las raíces de los discos `local` y `public`. El alcance actual es metadatos y policy. El acceso a archivos, retención aplicada, eliminación, exportación, enlace de WhatsApp, captura de selección de montura y snapshot de destino se integran con sus flujos correspondientes.

### Revisión manual con datos sintéticos

Desde la raíz del repositorio en WSL, con `.env.testing` y `DB_TEST_PASSWORD` preparados según [la guía de Docker](13-local-docker.md), crea una instancia de revisión que usa PostgreSQL en memoria y publica el panel en el puerto 8011.

```bash
review_config=$(mktemp /tmp/smartfit-rbac-review.XXXXXX)
cat > "$review_config" <<'YAML'
services:
  app-test:
    command: php artisan serve --host=0.0.0.0 --port=8000 --no-reload
    environment:
      APP_URL: http://localhost:8011
      APP_DEBUG: 'false'
      SESSION_DRIVER: database
      SESSION_COOKIE: smartfit_rbac_review
      DB_CONNECTION: pgsql
      DB_HOST: db-test
      DB_DATABASE: smartfit_test
      DB_USERNAME: smartfit_test
      DB_URL: ''
      DATABASE_URL: ''
    networks: [test, review]
    ports:
      - '127.0.0.1:8011:8000'
  db-test:
    volumes: !reset []
    tmpfs:
      - /var/lib/postgresql/data

networks:
  review:
YAML

review_compose=(docker compose -p chiki-smartfit-rbac-review -f compose.yaml -f "$review_config" --profile test)
"${review_compose[@]}" up -d --wait app-test
"${review_compose[@]}" exec -T app-test php artisan migrate --no-interaction
"${review_compose[@]}" exec -T app-test php artisan db:seed --class=SmartFitReviewSeeder --no-interaction
"${review_compose[@]}" exec -T db-test psql -U smartfit_test -d smartfit_test -c '\d fit_cases'
```

1. Abre `http://localhost:8011/admin/login` desde Windows. El seeder muestra los tres correos y sus contraseñas aleatorias en la terminal.
2. Entra como administrador, abre «Casos», revisa las tres filas y copia las URLs de detalle de A, B y del caso sin sede.
3. En sesiones separadas, entra con los dos asesores. Cada uno debe ver su fila y obtener 404 al pegar las otras dos URLs. Inicia la revisión de A como asesor A y comprueba que solo A queda «En revisión». Abre una URL de detalle en sesión anónima y confirma que lleva al login.
4. Examina las migraciones, el seeder y los ADR-016–019. Confirma si apruebas rol, habilitación profesional, visibilidad por sede y el tratamiento de casos sin sede.
5. Al terminar, ejecuta `"${review_compose[@]}" down` en la misma terminal para retirar esta instancia efímera.
