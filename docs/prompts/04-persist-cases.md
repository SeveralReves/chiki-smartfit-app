# Prompt 04 — Persistencia de ambos recorridos

**Meta:** solicitudes reales con consentimiento, foto privada, idempotencia y confirmación. Requiere 01–03 DONE.

Lee 04/05/06/08. Implementa Form Requests y action transaccional para `POST /smartfit/cases`, cálculo validado de escala/estimación y DTO versionado; no confiar en valores enviados. Renovación: A/DBL/temple manual, foto montura puesta, campos desconocidos nullable, no OCR; no candidato si faltan reglas. Validar consentimiento versión y mínimo de datos, limitar rate/upload MIME/dimensiones, re-encode si compatible, storage privado y cleanup tras error. Implementar idempotency de solicitud, código persistido y response mínima; sin endpoint público de lectura por código. Usar estado pendiente de asignación hasta paso 05; no inventar número WhatsApp. Vue conserva datos solo en memoria, errores/retry y elimina al terminar.

**Pruebas agente:** T02, T07, T11, T13, T09 parcial rutas foto/ID; datos inválidos, submit duplicado, rollback, archivo privado, CSRF, 429, XSS. Verificar E2E con fixtures sintéticos, no fotos reales.

**Pruebas Gabriel:** crea un caso de cada flujo, revisa DB y confirmación, simula mala conexión y doble submit; confirma foto protegida, número de caso único, datos originales intactos y no éxito falso. Gate: caso persiste sin depender del catálogo real.

## Instrucciones de ejecución
Actúa como agente responsable de este paso de la **Fase contractual 1**. Lee `AGENTS.md`, `docs/PROGRESS.md`, `docs/01-scope.md`, `docs/02-architecture.md`, `docs/03-visual-system.md` y `docs/DECISIONS.md` antes de cambios. Revisa git y dependencias. No adelantes el siguiente paso ni modifiques demos originales. Si falta una decisión importante o un insumo, documenta el bloqueo y realiza solo lo seguro. Usa código en inglés, UI/documentos en español, BEM/SCSS sin Tailwind público. No tocar producción ni datos reales. Al cerrar, actualiza PROGRESS/DECISIONS y entrega lista de archivos, comandos con resultado real, riesgos, prueba manual pendiente y estado READY_FOR_REVIEW o BLOCKED; DONE solo con aprobación de Gabriel. No autoavances.
