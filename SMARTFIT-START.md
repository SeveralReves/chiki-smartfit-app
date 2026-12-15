# Chiki SmartFit · Kit de arranque y dirección de agentes

**SVR Data Technologies · Fase contractual 1 · Revisión Docker/PostgreSQL · 13/12/2026**

Este paquete es documentación operativa y herramientas de preparación, no una aplicación Laravel implementada. El anticipo fue confirmado por Gabriel el 12/12 (recibido el 11/12); no se incluye evidencia bancaria ni datos fiscales. La fecha de arranque contractual se confirma al recibir también los requisitos completos. No subir contratos, facturas, RIF, conversaciones privadas o fotos de menores al repositorio.

## Arranque en WSL

1. Abre `\\wsl.localhost\Ubuntu\home\gabo\Projects\chikilentes` en el Explorador o usa `cd ~/Projects/chikilentes` en Ubuntu. Identifica las dos carpetas fuente reales (`ls -la`, `find . -maxdepth 3 -name package.json -not -path '*/node_modules/*'`). No asumimos sus nombres exactos.
2. Crea un directorio **nuevo**, por ejemplo `~/Projects/chikilentes/smartfit-app`, o utiliza el Laravel que ya creaste. No instales Laravel dentro de las carpetas de las demos. Si no existe, crea solo el directorio vacío; el agente del paso 00 inicializará Laravel **desde un contenedor Docker**, con PHP/Composer compatibles y UID/GID del usuario. No necesitas instalar PHP, Composer, Node ni PostgreSQL en WSL/Windows. Si ya existe Laravel, conservarlo. Ver `docs/13-local-docker.md`.
3. Descomprime el ZIP de archivos base en una carpeta temporal. Desde la raíz de la app, copia `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `SMARTFIT-START.md`, `docs/`, `demo/` y `scripts/` revisando colisiones. El ZIP de prompts se extrae por separado en esa misma raíz, de forma que quede `docs/prompts/00-bootstrap.md`. En un proyecto con avances, fusiona PROGRESS y DECISIONS sin borrar evidencia previa. Si hay archivos existentes, fusiona manualmente; no sobrescribas un README de Laravel o instrucciones del proyecto. Esta guía ya se llama `SMARTFIT-START.md` para no sustituir el README de Laravel.
4. Importa las demos con `bash scripts/import-demos.sh --dry-run /ruta/presentacion /ruta/poc` desde cualquier directorio. Inspecciona lo que se copiará; después ejecuta con `--apply` y las rutas reales. Copia solo código y activos permitidos, nunca datos reales. Revisa el staging de Git antes de hacer commit. Si alguna demo contiene subproyectos, selecciona su raíz real.
5. Abre Codex en la raíz de la app y usa `docs/prompts/00-bootstrap.md`. No le pases los nueve prompts juntos. Ejecuta un paso, verifica pruebas automáticas y manuales, actualiza `docs/PROGRESS.md` y crea un commit revisado. Continúa con el siguiente prompt únicamente cuando el anterior esté aceptado.

## Orden de lectura

| Documento | Finalidad |
|---|---|
| `AGENTS.md` | Reglas no negociables de agentes. |
| `docs/01-scope.md` | Alcance contractual trazable, exclusiones y preguntas. |
| `docs/02-architecture.md` | Laravel/Filament, Blade + Vue islands, SCSS/BEM, versiones a verificar. |
| `docs/03-visual-system.md` | Especificación visual basada en la demo comercial; extracción de tokens exactos. |
| `docs/04-flows.md` | Flujos, rutas y criterios de interacción. |
| `docs/05-data-and-permissions.md` | Modelo propuesto, estados, políticas y exportación. |
| `docs/06-measurement.md` | Calibración, reglas ópticas, errores y plan de validación. |
| `docs/07-catalog-routing.md` | Catálogo piloto, recomendaciones y WhatsApp. |
| `docs/08-privacy-security.md` | Seguridad, consentimiento y entrega. |
| `docs/09-roadmap.md` | Hitos y puertas de aceptación. |
| `docs/10-testing.md` | Matriz de pruebas automáticas, manuales y piloto. |
| `docs/11-client-inputs.md` | Requisitos y decisiones pendientes de Chiki. |
| `docs/12-release-handoff.md` | Despliegue, soporte y aceptación. |
| `docs/13-local-docker.md` | Entorno reproducible Docker Compose, PostgreSQL, comandos y DB de pruebas. |
| `docs/PROGRESS.md` | Estado vivo del proyecto. |
| `docs/DECISIONS.md` | Decisiones y cambios, sin datos privados. |
| `docs/prompts/` | Prompts independientes por paso y revisión. |
| `demo/README.md` | Uso y copia de las dos referencias originales. |

**Fuente de verdad:** contrato/alcance aprobado > confirmaciones escritas posteriores > estos documentos > demos. La demo de presentación manda en lo visual; el POC es una referencia técnica, no un diseño. Cualquier conflicto se registra y se escala a Gabriel, no se resuelve inventando funcionalidades.

**Nota de acceso:** se revisaron la transcripción de reunión, la propuesta y contrato cargados y el resumen de Codex. Se inspeccionaron las capturas disponibles de ambas demos; sus URLs no pudieron abrirse mediante la herramienta web y la ruta local WSL no estaba montada en este entorno. No se han copiado los proyectos ni verificado sus dependencias reales. El paso 00 resuelve eso en tu equipo.
