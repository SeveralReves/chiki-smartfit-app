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
