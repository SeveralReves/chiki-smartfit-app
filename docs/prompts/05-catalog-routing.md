# Prompt 05 — Catálogo, orientación y WhatsApp

**Meta:** catálogo piloto y derivación reales, con fallback seguro. Requiere 04 DONE y confirmaciones de datos/reglas.

Lee docs 06/07/11. Solicita o verifica fuente aprobada (API read-only o export, si no, carga alternativa acordada). Implementa import idempotente con validación/dry-run, activos y metadatos; no stock falso. Define versión de reglas validada con especialista para filtrar y ordenar por A/DBL/medidas comparables, orientar renovación keep/increase/decrease o review_required. Si no están aprobadas, deja feature bloqueada con flujo de revisión, no inventes tolerancias. Guarda resultado y snapshots; sin OCR, CRM o 3D. Resuelve destino por ciudad/asesor/sede y fallback acordado; número validado y texto+caseCode encoded, no PII. WhatsApp solo abre, no envía. Persiste caso antes de enlace; si no hay ruta, conserva caso pendiente.

**Pruebas agente:** T08, T10, T07, T11: import duplicado/inválido, datos faltantes, inactivos, ancho nominal separado, sin candidato, ciudad/fallback/asesor y sin ruta, acentos y PII ausente, no enviar mensajes de verdad. Documentar reglas acordadas y pruebas.

**Pruebas Gabriel:** valida 10–15 referencias autorizadas con Chiki, comprueba candidatos de dos casos y link correcto (sin enviar), cambia destino desde configuración y verifica; caso sin ruta visible admin. Si faltan insumos, gate BLOCKED o READY_FOR_REVIEW solo para parte sintética, no DONE.

## Instrucciones de ejecución
Actúa como agente responsable de este paso de la **Fase contractual 1**. Lee `AGENTS.md`, `docs/PROGRESS.md`, `docs/01-scope.md`, `docs/02-architecture.md`, `docs/03-visual-system.md` y `docs/DECISIONS.md` antes de cambios. Revisa git y dependencias. No adelantes el siguiente paso ni modifiques demos originales. Si falta una decisión importante o un insumo, documenta el bloqueo y realiza solo lo seguro. Usa código en inglés, UI/documentos en español, BEM/SCSS sin Tailwind público. No tocar producción ni datos reales. Al cerrar, actualiza PROGRESS/DECISIONS y entrega lista de archivos, comandos con resultado real, riesgos, prueba manual pendiente y estado READY_FOR_REVIEW o BLOCKED; DONE solo con aprobación de Gabriel. No autoavances.
