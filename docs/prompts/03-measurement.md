# Prompt 03 — Cámara y calibración

**Meta:** tecnología real del POC integrada con estilo Chiki. Requiere 02 DONE.

Lee `docs/06-measurement.md`. Inspecciona POC y porta MediaPipe real (versiones fijadas), adapter cámara, landmarks, funciones puras y mapeo de coordenadas. Foto congelada, puntos de iris/laterales verificados, referencia manual de mismo borde, cálculo solo si válida. Implementa estados de calidad, error, repetir, stop tracks; processing local y sin video persistido. Corrige espejo/object-fit/letterbox y sincronía de frame. No usar iris promedio, edad o heurística falsa. UI con SCSS/BEM y referencia de demo comercial. Separar lógica fake solo para tests. No presentar mm como exactos ni declarar PD clínica. Documentar landmarks y algoritmo.

**Pruebas agente:** T03–T05, T06 (manual si hardware), pruebas puras con ejemplos del documento, inválidos, reintento, cámara/modelo fallan, permisos, stop tracks, UX. Build/typecheck, e2e fake sin afirmar validación óptica.

**Pruebas Gabriel:** adulto voluntario o patrón en desktop, Android e iOS si disponibles; luz, espejo, cámara denegada, patrón a distintas profundidades, reintento, salir; verificar que nunca hay mm sin referencia, no datos hacia terceros. Capturas sanitizadas, medición real pendiente de especialista. Gate técnico, no de precisión clínica.

## Instrucciones de ejecución
Actúa como agente responsable de este paso de la **Fase contractual 1**. Lee `AGENTS.md`, `docs/PROGRESS.md`, `docs/01-scope.md`, `docs/02-architecture.md`, `docs/03-visual-system.md` y `docs/DECISIONS.md` antes de cambios. Revisa git y dependencias. No adelantes el siguiente paso ni modifiques demos originales. Si falta una decisión importante o un insumo, documenta el bloqueo y realiza solo lo seguro. Usa código en inglés, UI/documentos en español, BEM/SCSS sin Tailwind público. No tocar producción ni datos reales. Al cerrar, actualiza PROGRESS/DECISIONS y entrega lista de archivos, comandos con resultado real, riesgos, prueba manual pendiente y estado READY_FOR_REVIEW o BLOCKED; DONE solo con aprobación de Gabriel. No autoavances.
