# Prompt 02 — Port visual y recorridos

**Meta:** home y wizard de ambos flujos fieles a la presentación. Requiere 00–01 DONE.

Usa inventario de 00, `docs/03-visual-system.md` y `04-flows.md`. Porta hero, logo, patrón, tipografía, fotos autorizadas, composición azul/amarillo/rosa, botones y tarjetas al Blade/SCSS BEM. Usa islas Vue solamente para el wizard, estados y pasos reactivos. Conserva orden y UX real de demo, adapta consentimiento antes de cámara, campos mínimos, validaciones, errores y acciones volver. Quita modo presentación, autocompletado y éxito simulado. Deja componentes de cámara/submit explícitamente no implementados si faltan; no fingir datos. Añade responsive, reduced motion, focus y textos accesibles. No alterar estética para hacer un starter genérico.

**Pruebas agente:** T01/T02/T15, build, unit de navegación/validación, screenshots sin PII 390×844 / 1440×900, 320 px sin overflow, prueba accesible de estados. Mostrar comparativa con demo real (no recreada) y registrar desviaciones. No usar Tailwind público.

**Pruebas Gabriel:** compara demo y app lado a lado móvil/desktop; comprueba selección, pasos, retroceso, consent y apariencia; prueba teclado y textos largos. Aprueba fidelidad antes de cámara.

## Instrucciones de ejecución
Actúa como agente responsable de este paso de la **Fase contractual 1**. Lee `AGENTS.md`, `docs/PROGRESS.md`, `docs/01-scope.md`, `docs/02-architecture.md`, `docs/03-visual-system.md` y `docs/DECISIONS.md` antes de cambios. Revisa git y dependencias. No adelantes el siguiente paso ni modifiques demos originales. Si falta una decisión importante o un insumo, documenta el bloqueo y realiza solo lo seguro. Usa código en inglés, UI/documentos en español, BEM/SCSS sin Tailwind público. No tocar producción ni datos reales. Al cerrar, actualiza PROGRESS/DECISIONS y entrega lista de archivos, comandos con resultado real, riesgos, prueba manual pendiente y estado READY_FOR_REVIEW o BLOCKED; DONE solo con aprobación de Gabriel. No autoavances.
