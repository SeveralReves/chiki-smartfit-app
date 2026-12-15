# Prompt 06 — Filament y revisión profesional

**Meta:** panel operativo completo y supervisión humana. Requiere 01–05 DONE.

Lee mock admin en demo comercial y docs 03/05/08. Construye recursos Filament para gestión sedes/ciudades, asignaciones, destinos, catálogo y solicitudes; filtros y detalle con foto privada, estimación, números y estado. Administrador global, asesor solo sedes permitidas; config de perfiles que revisan. Acción de revisión registra actor, medida física independiente, método, corrección, decisión y notas sin modificar estimación original; estado reviewed requiere decisión humana. Export estructurado autorizado, sin fotos públicas, neutralizar fórmulas CSV. Widgets solo conteos operativos si ayudan al mock. Configurar marca con APIs Filament y SCSS aislado; sin custom Tailwind. No CRM ni tracking de ventas.

**Pruebas agente:** T09, T12, T14, T13: policy direct URL/list/detail/actions/export/relations/widgets/images y estados, reasignación, original inmutable; prueba usuario inactivo. Build, suite, captura admin sin PII.

**Pruebas Gabriel:** admin configura sede y asesor, entra como asesor A/B, abre sus casos y revisa; confirma que ni URL/descarga/export ajenos funcionan. Revisa medida real y corrección separadas, export y apariencia del mock.

## Instrucciones de ejecución
Actúa como agente responsable de este paso de la **Fase contractual 1**. Lee `AGENTS.md`, `docs/PROGRESS.md`, `docs/01-scope.md`, `docs/02-architecture.md`, `docs/03-visual-system.md` y `docs/DECISIONS.md` antes de cambios. Revisa git y dependencias. No adelantes el siguiente paso ni modifiques demos originales. Si falta una decisión importante o un insumo, documenta el bloqueo y realiza solo lo seguro. Usa código en inglés, UI/documentos en español, BEM/SCSS sin Tailwind público. No tocar producción ni datos reales. Al cerrar, actualiza PROGRESS/DECISIONS y entrega lista de archivos, comandos con resultado real, riesgos, prueba manual pendiente y estado READY_FOR_REVIEW o BLOCKED; DONE solo con aprobación de Gabriel. No autoavances.
