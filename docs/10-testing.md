# 10 — Pruebas y aceptación

## Estrategia
Laravel tests para dominio, HTTP, DB, auth y policies; Vitest para funciones geométricas y componentes Vue, Playwright para recorridos con adaptador de cámara fake determinista y fixtures sin PII. Las pruebas fake prueban orquestación, no precisión ni funcionamiento real de cámara. Probar hardware real aparte. Usar servicio PostgreSQL de tests dedicado, misma versión mayor que desarrollo; exigir guarda de entorno/host/DB antes de pruebas destructivas, sin SQLite; ver docs 13. Usar factories de ciudades/sedes/asesores y datos de monturas ficticios marcados TEST. No imágenes reales de menores ni servicios externos. Tests HTTP prueban Form Requests, response y persistencia, no solo status 200. Usar `Storage::fake` para test de archivo y probar autorización/limpieza. `npm run test`, `npm run typecheck`, `npm run build`, `php artisan test`, `vendor/bin/pint --test`, `npm run test:e2e` cuando existan; Ejecutar todos esos comandos dentro de los servicios Docker apropiados, según docs 13; CI con lockfiles, PostgreSQL test y build, sin deploy automático.

## Matriz trazable
| ID | Tipo | Caso y resultado esperado |
|---|---|---|
| T01/F1-01 | E2E/manual | Home responsive, elegir cada flujo, retroceso conserva datos no sensibles, validación, sin modo presentación ni datos simulados. |
| T02/F1-08 | unit/E2E | Sin consentimiento, cámara no se invoca y POST se rechaza; aceptar versión correcta, cambiar versión invalida antigua según política. |
| T03/F1-02 | unit | Referencia 85.6/200 px, ancho 300 px → 128.4 mm; iris 140 px → 59.92 mm. Referencia 0/ausente/NaN/infinita/negativa → inválida y mm null. No unidades falsas. |
| T04/F1-02 | unit | Landmarks `(0.1,0.2)` a `(0.4,0.6)` en 1000×500 → hypot(300,200)=360.555... px; escala CSS independiente; probar letterbox, cover, mirror y out-of-bounds. |
| T05/F1-02 | unit/component | Una foto, puntos correctos; cara faltante/múltiple, marca diagonal/no válida cuando detectable o confirmación manual, reintento borra valores; fallo modelo/cámara; tracks stop on unmount. |
| T06/F1-02 | manual | Chrome/Edge desktop, Chrome Android, Safari iOS si disponible; permiso concedido/denegado, orientación, luz pobre, otra distancia, sin referencia, cambio de cámara, retorno y cierre. Confirmar overlay y captura, no solo build. |
| T07/F1-03 | unit/E2E | Ingreso 52–18–135, nominal 122 mm; campos no legibles → pendiente; foto autorizada; sin OCR ni supuesta medición en mm nueva. |
| T08/F1-04 | feature/unit | Import idempotente y dry-run, duplicados, faltantes, datos inválidos, solo activas y reales, A/DBL distintos, ancho real vs nominal, sin stock falso; ningún candidato → revisión. |
| T09/F1-05 | feature | Admin ve A y B, asesor A ve A solo, asignado a múltiples sedes ve su conjunto, inactivo/anon denegado, casos sin sede solo admin. ID directo, búsqueda, export, actions masivas, imágenes y widgets sin fuga. |
| T10/F1-06 | unit/feature/E2E | Ciudad correcta/destino asesor/fallback aprobado/sin ruta, destino validado, acentos URL-encoded, código guardado, URL no contiene alias/foto/medidas, sin envío automático. |
| T11/F1-05 | feature/E2E | Doble submit/retry con idempotency, 422 datos inválidos, 419 CSRF cuando middleware activo, 429 rate limit, rollback de DB y archivo al fallar; no código fantasma. |
| T12/F1-07 | feature/manual | Registrar medida física y corrección, versión y actor; original inmutable, revisión de otro asesor denegada, reviewed requiere decisión humana. |
| T13/F1-08 | feature | MIME falso, SVG, oversize, traversal, XSS, foto privada, eliminación/revocación según política, sin EXIF cuando re-encode, no acceso con código público. |
| T14/F1-09 | feature/manual | Export autorizado, neutralización CSV formulas, no fotos, filtros por scope, restore DB + storage sintéticos, guía reproducible. |
| T15/F1-01 | visual/manual | Capturas comparación con demo a 390×844 y 1440×900 (320px adicional), responsive, contraste, teclado, reduced motion, sin generic UI ni clases Tailwind públicas. |
| T16/F1-10 | manual | Casos independientes con medida profesional, registro de método/versión y comparación, métricas de error y fallas (sin threshold contractual). |

### Revisión manual por Gabriel (no delegable a tests fake)
1. Recorre primeros lentes de principio a fin con un adulto voluntario o patrón/fixture seguro, tarjeta patrón sin información y dispositivo real. Antes de consentimiento no se enciende cámara. Repite, cambia distancia y prueba fallo; comprueba mm solo con referencia válida y labels correctos. Comparación manual no valida exactitud pediátrica.
2. Recorre renovación con números ejemplo y foto autorizada de prueba, selecciona variante real del piloto cuando disponible, guarda y verifica que el enlace abre el WhatsApp correcto sin enviar. Comprueba caso y código en Filament; vuelve atrás/red mala y doble toque.
3. Crea asesor A/B, abre caso ajeno por URL y por export/imagen, comprueba 403/404 y ausencia en tablas, busca, revisa y corrige como permitido. Admin supervisa ambos. Revisa export y ausencia de datos en logs o URL.
4. Compara todas las pantallas con presentación, admin mock y mobile. Pide a un tercero adulto recorrerlo sin instrucciones adicionales, anota fricción. Prueba en móvil real HTTPS (no solo emulación). Valida teclado, errores y loading. Capturas sin PII.
5. Completa tabla de aceptación con fecha, dispositivo/navegador, pasos, esperado, observado y evidencia sanitizada. P0 bloquea (privacidad/seguridad, pérdida de datos, flujo no funcional o mm falso); P1 importante (error de recomendación/routing, acceso, UX móvil); P2 cosmético a acordar. No liberar con P0/P1 abiertos. No inventar pruebas ni aprobaciones del cliente.

## Plantilla de evidencia
`ID | commit | entorno | comando/pasos | resultado PASS/FAIL/NO EJECUTADO | evidencia | responsable`. Usar `docs/PROGRESS.md` y si crece crear `docs/qa/YYYY-MM-DD.md`. No capturas privadas, tokens ni nombres de menores. Estado READY_FOR_REVIEW si CI verde y manual pendiente; DONE al aprobar gate.
