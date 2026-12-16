# Inventario visual de Chiki SmartFit

Fuente del 15/12/2026. El CSS y los componentes de la [presentación comercial](../demo/commercial/) registran la implementación. El [documento de diseño](../demo/commercial/DESIGN.md) documenta la procedencia de los activos. La descripción turquesa/violeta de `PRODUCT.md` corresponde a otra dirección visual. El código inspeccionado y las capturas usan azul, amarillo y rosa como colores dominantes.

| Uso | Valor en `src/style.css` |
|---|---|
| Acción y hero | `--blue: #0055d1`, `--blue-dark: #003f9e`, `--blue-soft: #e7f2ff` |
| Texto y borde | `--ink: #00264f`, `--muted: #496074`, `--line: #dbe6f2` |
| Superficie | Blanco en inicio, `--paper: #f6faff` como fondo general |
| Acentos | `--yellow: #f9bf2d`, rosa de montura `#f77faa`, halo `#1072af`, `--pink-soft: #fdecf3`, `--pink-dark: #91244d` |
| Titulares | Barlow Condensed 700 y 800, alternativa `Arial Narrow`, titular de escritorio `800 clamp(61px, 6.75vw, 102px)/0.88` |
| Texto | Inter 400, 700 y 800, alternativa `system-ui`, base `400 15px/1.55` |

El header blanco une el logo multicolor y el texto SmartFit. El hero conserva «Pequeños lentes. Grandes aventuras.», patrón de lentes al 9% de opacidad, foto recortada con montura rosa, halo azul y CTA amarillo «Encuentra su talla». Debajo van renovación en rosa y primeros lentes en amarillo, con foto, texto y flecha. En móvil se apilan el texto, la ilustración y las tarjetas. El CSS contiene ajustes a 1050, 760 y 500 px, tramos de 761–1059 y desde 1060 px, y ajustes puntuales a 900 y 360 px. `Home.vue` anima con GSAP la entrada, el reflejo y la decoración. El seguimiento del puntero exige puntero fino y `hover`. La preferencia de movimiento reducido desactiva estos efectos.

### Activos y procedencia

- `public/media/chiki-lentes-logo.png` (400×227), `chiki-lentes-pattern.png` (170×150) y `public/favicon.png` corresponden a la marca y a derivados de su motivo de lentes.
- `public/media/chiki-hero.webp` (960×1200), `renovacion.webp` y `captura.webp` (780×780) son retratos ficticios según `DESIGN.md`. `recorrido-primeros-lentes.webp` y `recorrido-renovacion.webp` son miniaturas ficticias de 192×192. Gabriel autorizó los activos originales para desarrollo y revisión visual el 16/12. La autorización para el piloto real sigue pendiente. [ADR-020](DECISIONS.md).
- Las cuatro imágenes `public/media/montura-*.webp` son ilustrativas, de 420×420. Las fichas reales del piloto usarán imágenes y dimensiones acordadas.
- Los cinco archivos WOFF2 latinos están en `public/fonts/`. Las licencias de Inter y Barlow Condensed están en `licenses/` junto con la de Lucide. `src/components/Icon.vue` usa los datos de `lucide.json`. GSAP se identifica en el manifiesto y su licencia de uso sigue pendiente de revisión antes de portarlo.

### Mapa a la aplicación

| Fuente | Destino previsto | Fidelidad y adaptación |
|---|---|---|
| `/`, `Home.vue`, `Brand.vue`, `App.vue` | Blade y SCSS/BEM | Composición, navegación, logo, CTA y tarjetas. Quitar modo presentación y cambiar la nota de simulación por el alcance orientativo aprobado. |
| `/evaluacion/:tipo`, `Wizard.vue` | Vista Blade con islas Vue | Mantener guía, progreso, campos, captura y estados. Sustituir ejemplos y foto simulada por consentimiento, entrada real y captura autorizada. |
| Resultado dentro de `Wizard.vue` | Isla de resultados | Preservar jerarquía de sugerencias con calibres numéricos, fichas del piloto y revisión. Retirar etiquetas XS–L y reglas simuladas. |
| `/confirmacion/:id`, `Confirmation.vue` | Confirmación ligada al estado de la solicitud | Código de atención y continuidad manual mediante WhatsApp después de guardar. El código no habilita lectura pública. |
| `/admin`, `/admin/catalogo`, `/admin/solicitudes/:id`, `Admin.vue` | Filament | Conservar jerarquía de solicitudes, filtros, estados y revisión. En escritorio, ficha con navegación lateral; en móvil, navegación superior, métricas en cuadrícula y filas compactas. Los recursos de Filament usarán sus APIs de marca. |

El orden del asistente en `Wizard.vue` es Datos → Preparación (primeros lentes) o Montura actual (renovación) → Captura → Resultado → Solicitud. `Confirmation.vue` muestra el resumen y el código después del último paso. El paso 02 conservará esta secuencia visual y adaptará el consentimiento antes de cualquier cámara o foto.

### Capturas de referencia

Chromium en Playwright 1.58.2 capturó la copia local de la demo comercial con movimiento reducido y sus fixtures sintéticos. En ambos tamaños se verificaron la portada, las dos rutas de evaluación y `/admin`, con respuesta HTTP 200, textos visibles, sin desbordamiento horizontal ni excepciones de página.

| Vista | 1440×900 | 390×844 |
|---|---|---|
| Inicio | [Escritorio](qa/bootstrap-commercial/home-1440x900.png) | [Móvil](qa/bootstrap-commercial/home-390x844.png) |
| Panel | [Escritorio](qa/bootstrap-commercial/admin-1440x900.png) | [Móvil](qa/bootstrap-commercial/admin-390x844.png) |

El [índice original](../demo/commercial/docs/revision-visual.md) conserva las capturas históricas de guía, captura, resultado y detalle, además de otras dimensiones de portada y panel.

La [comparativa del paso 02](qa/visual-flows/README.md) reúne las capturas de la demo original y el port en 390×844 y 1440×900, las diferencias y la guía para revisar teclado, selección, retroceso y consentimiento.
