# Prompt 01 — Modelo mínimo y autorización

**Meta:** persistencia y acceso seguro, sin UI pública completa todavía. Requiere 00 DONE.

Lee docs 01, 04, 05, 08. Define enums y migrations para ciudades, sedes, usuarios/asignación, destinos, referencias, casos/medidas/revisiones/fotos mínimas y constraints. Ajusta propuesta al schema existente, no duplicar ni meter CRM. Seed factories sintéticas; no números reales. Crea policies y scopes de consultas, `canAccessPanel` y servicios de asignación. Define DTOs/versionado y código único no enumerable. No persistir video ni landmarks crudos. No ejecutar migraciones destructivas.

**Pruebas agente:** T09 (admin/asesores A/B/multisede/inactivo/anónimo/caso sin sede), invariantes PostgreSQL en servicio test aislado, FKs, unicidad, código colisiones, transiciones y acceso directo; prueba también query scope de relaciones. Corre suite + Pint.

**Pruebas Gabriel:** examinar schema y fixtures; iniciar como admin y dos asesores; confirmar que no pueden ver ni modificar casos ajenos (puedes usar rutas de prueba privadas o recursos mínimos). Aprobar roles y decisiones. No dar por aceptado el resto del panel.

## Instrucciones de ejecución
Actúa como agente responsable de este paso de la **Fase contractual 1**. Lee `AGENTS.md`, `docs/PROGRESS.md`, `docs/01-scope.md`, `docs/02-architecture.md`, `docs/03-visual-system.md` y `docs/DECISIONS.md` antes de cambios. Revisa git y dependencias. No adelantes el siguiente paso ni modifiques demos originales. Si falta una decisión importante o un insumo, documenta el bloqueo y realiza solo lo seguro. Usa código en inglés, UI/documentos en español, BEM/SCSS sin Tailwind público. No tocar producción ni datos reales. Al cerrar, actualiza PROGRESS/DECISIONS y entrega lista de archivos, comandos con resultado real, riesgos, prueba manual pendiente y estado READY_FOR_REVIEW o BLOCKED; DONE solo con aprobación de Gabriel. No autoavances.
