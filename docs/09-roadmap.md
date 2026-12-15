# 09 — Roadmap de implementación de Fase 1

**Son pasos internos, no las fases comerciales 2 y 3.** Estimación de trabajo: 10–15 días hábiles una vez recibidos requisitos completos, dependiente de catálogo y accesos. No fijar fechas de entrega sin confirmar arranque; no convertir esta estimación en compromiso adicional. Los pasos 00–08 son unidades con gate manual; no ejecutar en bucle sin revisión.

| Paso | Meta verificable | Estimación | Depende de | Gate Gabriel |
|---|---|---|---|---|
| 00 | Inventario WSL/Docker, Compose reproducible, PostgreSQL dev/test, demos copiadas, versiones verificadas, skeleton Laravel/Filament/Vue+SCSS, tests base. | 0.5–1d | Repo/WSL | App y panel abren desde Docker, build/test PostgreSQL aislado limpios, inventario visual. |
| 01 | Modelo DB, casos, sedes/roles/destinos, policies y seeds sintéticos. | 1–1.5d | 00 | Admin/asesores sin fugas; migrations/test aislado. |
| 02 | Home y estructura de ambos recorridos fieles al mock, UI SCSS/BEM y consentimiento real, inputs/estados. | 1–2d | 00–01 | Comparación visual desktop/móvil, navegación/teclado. |
| 03 | Motor de cámara/calibración portado, pruebas geométricas, estados de calidad, UI Chiki. | 2–3d | 02 | Cámara móvil/desktop real, tarjeta y errores, no mm inválidos. |
| 04 | Guardado de casos de ambos recorridos, foto privada, idempotencia, revisión de montura actual. | 1–1.5d | 01–03 | Casos persistentes y sin fuga de imagen/PII; retry. |
| 05 | Catálogo piloto read-only, recomendaciones explicables y routing WhatsApp configurable. | 1–1.5d | 01–04, datos/reglas | 10–15 refs y rutas reales acordadas o bloqueo, no stock falso. |
| 06 | Panel Filament completo, filtros, detalle, correcciones, revisión profesional, exportación. | 1–1.5d | 01–05 | Admin/asesor y corrección visible, export seguro. |
| 07 | Integración, QA E2E, accesibilidad, seguridad, calibración técnica y cierre de defectos. | 1–2d | 02–06 | Matriz P0/P1 verde, revisión visual y pruebas de dispositivos. |
| 08 | Staging/entrega, documentación, privacidad, demo UAT, export/restore y aceptación. | 1d | 07, decisiones cliente | Gate entrega acordado y confirmación por escrito. |

Los pasos 02/03 y preparación de importador pueden avanzar en ramas separadas solo tras definir DTO/contratos y dueño de archivos. No abrir pruebas con menores hasta que se cierre gate privacidad. Validación del piloto y ajustes dentro del soporte acordado según alcance; mejoras y cambio de motor avanzado se cotizan Fase 2, no autoentrenamiento.

### Control de avance
`docs/PROGRESS.md` es bitácora única. Cada paso tiene prompt dedicado con objetivos, tests y pruebas manuales. Un agente implementa y otro revisa con `docs/prompts/review-gate.md`, Gabriel aprueba con evidencia. Cualquier cambio de alcance se registra en `docs/DECISIONS.md` y se detiene si afecta precio/contrato. Bugs de alcance no son nuevas funcionalidades. No decir 80% si solo hay mock visual; reportar gates y tests concretos. Siguiente acción tras este kit: paso 00, no crear features antes de revisar las demos.
