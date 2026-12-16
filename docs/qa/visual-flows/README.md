# Paso 02 — Comparación visual y prueba de recorridos

La columna de referencia se capturó desde el build de `demo/commercial/` montado en solo lectura. La columna de la app corresponde a Laravel con Blade y el asistente Vue, servido con PostgreSQL efímero. Las imágenes usan datos sintéticos y preferencia de movimiento reducido.

| Vista | Resolución | Presentación comercial original | App |
|---|---|---|---|
| Inicio | 1440×900 | [![Demo](demo-inicio-1440x900.png)](demo-inicio-1440x900.png) | [![App](app-inicio-1440x900.png)](app-inicio-1440x900.png) |
| Inicio | 390×844 | [![Demo](demo-inicio-390x844.png)](demo-inicio-390x844.png) | [![App](app-inicio-390x844.png)](app-inicio-390x844.png) |
| Primeros lentes · Preparación | 1440×900 | [![Demo](demo-primeros-lentes-1440x900.png)](demo-primeros-lentes-1440x900.png) | [![App](app-primeros-lentes-1440x900.png)](app-primeros-lentes-1440x900.png) |
| Primeros lentes · Preparación | 390×844 | [![Demo](demo-primeros-lentes-390x844.png)](demo-primeros-lentes-390x844.png) | [![App](app-primeros-lentes-390x844.png)](app-primeros-lentes-390x844.png) |
| Renovación · Montura actual | 1440×900 | [![Demo](demo-renovacion-1440x900.png)](demo-renovacion-1440x900.png) | [![App](app-renovacion-1440x900.png)](app-renovacion-1440x900.png) |
| Renovación · Montura actual | 390×844 | [![Demo](demo-renovacion-390x844.png)](demo-renovacion-390x844.png) | [![App](app-renovacion-390x844.png)](app-renovacion-390x844.png) |

[Captura pendiente, 390×844](app-captura-pendiente-390x844.png)

## Desviaciones y su motivo

- Inicio. Se conserva el hero, la paleta, el montaje de la foto, las tipografías y el orden de las tarjetas. La cabecera pierde el menú de presentación y el pie identifica a Chiki Lentes. La nota del hero describe la orientación y revisión humana.
- Movimiento. El botón amarillo y las tarjetas recuperan la elevación, el reflejo, el desplazamiento de las flechas y el giro de los retratos de la demo. El hero sigue el puntero mediante CSS y un módulo ligero. La entrada y el paralaje respetan la preferencia de movimiento reducido.
- Datos. Alias libre, edad opcional y selector de ciudades activas. Los campos se muestran vacíos. La guía de renovación usa un icono de lentes y un ejemplo de marcado.
- Consentimiento. Aparece en preparación o montura actual, antes de pasar a captura. La casilla parte desmarcada y puede retirarse al regresar. El texto queda pendiente de revisión operativa antes del piloto.
- Captura. El estado pendiente ocupa el espacio de la cámara y ofrece retroceso y regreso al inicio. Resultado y Solicitud conservan su lugar en la barra de progreso. Sus integraciones corresponden a los pasos siguientes.

## Revisión manual de Gabriel

Durante la revisión local, abre [la demo comercial](http://localhost:8013/) y [la app con ciudad sintética](http://localhost:8012/) desde Windows. La instancia sintética usa un PostgreSQL separado en memoria.

En escritorio con ratón, comprueba el reflejo del botón amarillo y de las tarjetas. Pasa el puntero por el retrato para comparar el desplazamiento del retrato y el halo.

1. Compara los pares del inicio y de ambos recorridos en escritorio y móvil. Fíjate en cabecera, composición del hero, tarjetas, barra de progreso y guía de renovación.
2. En la app, prueba ambos recorridos en la instancia sintética de revisión. Usa el selector de ciudad, deja la edad vacía, retrocede y comprueba que el alias y la ciudad se conservan.
3. Avanza con la casilla desmarcada. El foco debe pasar a la casilla y anunciarse el error. Márcala, entra a captura, vuelve y retira el consentimiento. Confirma que el acceso vuelve a bloquearse.
4. Recorre con el teclado, usa el enlace «Ir al contenido» y prueba con texto largo y 320 px de ancho. Confirma la fidelidad visual antes de aprobar el paso.

Las verificaciones automáticas están en [tests/Browser/visual-flows.cjs](../../../tests/Browser/visual-flows.cjs). El resultado detallado y los comandos de la suite están en [PROGRESS.md](../../PROGRESS.md).
