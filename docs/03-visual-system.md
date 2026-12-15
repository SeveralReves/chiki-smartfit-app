# 03 — Dirección visual: conservar Chiki SmartFit

## Fuentes y obligatoriedad
La demo comercial (https://chiki-smartfit-deploy.vercel.app/) es la referencia visual. El POC (https://smartfit-poc.vercel.app/) es referencia de tecnología, **no de look & feel**. Se revisó la captura comercial disponible: header blanco con logo multicolor Chiki y SmartFit a la izquierda, hero azul eléctrico con patrón de lentes, titular condensado grueso blanco/amarillo «Pequeños lentes. Grandes aventuras.», foto real de niña con lentes en composición circular amarilla con contornos rosa y formas turquesa, estrellas/detalles lúdicos, CTA amarillo; abajo elección de recorridos con tarjetas pastel rosa/amarillo y mini fotos. Texto azul marino, espacios amplios, confianza y cercanía. No reemplazar por SaaS genérico de tarjetas grises, iconografía robótica o gradientes de plantilla. No inventar hex, familias exactas o animaciones: extraer del código local en paso 00.

### Inventario visual obligatorio antes de implementar
- Revisar fuentes de la presentación: rutas, componentes, CSS, fuentes (licencia), colores exactos, logo, fotos y assets, iconos, animaciones, breakpoints, textos y estados. Tomar capturas de referencia a 390×844 y 1440×900 (y del admin). Capturas **sin datos reales**; documentar qué elementos del modo presentación se eliminan en la app real.
- Guardar inventario y valores verificados en `docs/visual-inventory.md` (crearlo en paso 00), con rutas de assets y mapeo demo → Blade/Vue/Filament. Solo reutilizar activos autorizados. No subir una foto del POC donde aparezca Gabriel u otra persona como fixture. No copiar código de simulación al entorno real.
- Mantener el wow visual del hero (composición y movimiento ya presentes); no agregar scroll/3D que impida usar la cámara. Usar GSAP si el original lo utiliza o si el efecto mejora la fidelidad; anima decoración/entrada, no campos críticos. Respeta `prefers-reduced-motion`, focus y teclado. Cargar fotos optimizadas, fuentes fallback, reservar dimensiones, evitar CLS.

## Convención de SCSS
`smartfit.scss` importa con `@use` módulos y tokens; `admin.scss` separado si se necesita. Clases `.smartfit-hero`, `.smartfit-hero__headline`, `.smartfit-hero__headline--accent`, `.fit-choice`, `.fit-choice--renewal`, `.fit-wizard__step`, `.fit-capture__overlay`, `.fit-capture__status--warning`, `.fit-result__notice`, `.case-status--review`. BEM plano; evitar nesting >2 niveles, `!important`, utilidades atómicas, colores duros dispersos. Tokens semánticos `--chiki-brand-blue`, `--chiki-brand-yellow`, `--chiki-brand-pink`, `--chiki-brand-ink`, `--chiki-surface`, `--chiki-space-*`, `--chiki-radius-*`, `--chiki-font-heading/body`; valores exactos se completan con fuente original. Breakpoints y tamaños coherentes; no generar CSS vacío. JS hooks por `data-*` no por clases de estilo.

## Mapa de interfaz
| Pantalla | Fidelidad y cambios de producto |
|---|---|
| Home | Reutilizar hero, logo, composición, mensajes, botones, tarjetas de recorridos. Quitar botón «Modo presentación» y leyenda «datos simulados», conservar nota de orientación experimental. |
| Wizard | Seguir el orden, barra de avance, ilustraciones, botones y estados del mock; confirmar textos reales con Chiki. No mostrar datos autocompletados ficticios. |
| Captura | Misma identidad visual; adaptar controles del POC a componentes Chiki. Overlay legible, instrucciones simples y feedback, botón repetir, marcar referencia sin ocultar imagen. |
| Resultados | Calibres en números (aro–puente–varilla si existe), no S/M/L; no mostrar certeza falsa. Fichas reales y aviso de revisión/stock. |
| Confirmación | Estado y código de caso, CTA WhatsApp humano; no afirmar mensaje enviado. |
| Admin | Mantener jerarquía del mock: solicitudes, filtros, estado, foto protegida, medidas estimadas, calibre, revisión y observaciones. Usar componentes Filament y ajustar marca/tipografía/colores permitidos; no copiar mock localStorage. |

## Gate visual
Gabriel compara capturas lado a lado con demo en desktop/móvil y recorre ambos flujos, errores, loading, sin cámara y revisión admin. Verifica contraste, tamaño táctil (44 px como objetivo), teclado, zoom, VoiceOver/TalkBack si disponible, 320px sin overflow, textos largos, movimiento reducido. Criterio: reconocible como la misma experiencia Chiki, no otro diseño. Toda desviación intencional queda registrada en `docs/DECISIONS.md` con motivo, aprobación y referencia.
