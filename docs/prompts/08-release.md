# Prompt 08 — Entrega y aceptación

**Meta:** piloto desplegable, independencia del cliente y soporte documentados. Requiere 07 DONE, requisitos y privacidad aprobados.

Lee docs 08/11/12. Elegir hosting/cuenta/costo con Gabriel y Chiki, TLS, env seguro, DB/storage privado, restore/rollback. No deploy ni migración de prod sin permiso. Preparar guía de instalación y operación, acceso admin, código/paquete según acuerdo, export, entrega segura de fotos y licencias. Staging sintético y configuración real solo autorizada, 10–15 refs, reglas/destinos aprobados. Preparar UAT contra F1, ventana y responsable, retest; no supeditar aceptación a precisión ni 20–40 casos. Coordinar piloto de medidas independientes y consentimiento. Registrar fecha entrega y soporte dos meses cuando se confirme, saldo y aceptación fuera de Git. No iniciar Fase 2.

**Pruebas agente:** reproducir build/deploy en staging autorizado, smoke, backup/restore, export autorizado, no PII/secrets, guía y checklist completo. Reportar qué no se pudo probar.

**Pruebas Gabriel:** prueba entorno real HTTPS y login, verifica acceso, export y restauración; reunión de aceptación con Chiki, registra por escrito observaciones y retest. DONE tras aprobación, no por el mero deploy. No presentar aceptación como firmada si no consta.

## Instrucciones de ejecución
Actúa como agente responsable de este paso de la **Fase contractual 1**. Lee `AGENTS.md`, `docs/PROGRESS.md`, `docs/01-scope.md`, `docs/02-architecture.md`, `docs/03-visual-system.md` y `docs/DECISIONS.md` antes de cambios. Revisa git y dependencias. No adelantes el siguiente paso ni modifiques demos originales. Si falta una decisión importante o un insumo, documenta el bloqueo y realiza solo lo seguro. Usa código en inglés, UI/documentos en español, BEM/SCSS sin Tailwind público. No tocar producción ni datos reales. Al cerrar, actualiza PROGRESS/DECISIONS y entrega lista de archivos, comandos con resultado real, riesgos, prueba manual pendiente y estado READY_FOR_REVIEW o BLOCKED; DONE solo con aprobación de Gabriel. No autoavances.
