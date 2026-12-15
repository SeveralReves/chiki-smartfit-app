# 01 — Alcance contractual y contexto de cliente

## Objetivo y situación
Chiki Lentes atiende familias desde Caracas, Valencia y otras ciudades. María Alejandra centraliza Instagram, responde, orienta tallas y deriva manualmente; las demoras limitan el crecimiento. El sitio sirve principalmente de catálogo, no inventario actualizado. Quiere un asesor dedicado online, supervisión global y distribución por ciudad. Rechaza bots impersonales; el cierre sigue humano. Santa Rosa de Lima está en transición a San Ignacio; Sambil Chacao es un kiosco, Valencia opera. **No hardcodear sedes, números, cierres ni stock; confirmar configuración con Chiki.** Toyes es una oportunidad de rediseño futuro, no un módulo de esta fase.

Reunión 02/12, borrador de contrato actualizado 08/12, anticipo recibido el 11/12 según Gabriel. Base USD 350 + IVA aplicable (175 + 175); saldo contra entrega/verificación. Plazo 2–3 semanas desde anticipo y requisitos completos. Firma final, requisitos completos, fecha de arranque, neto y tratamiento fiscal aún sin evidencia aquí; confirmar administrativamente fuera de Git. Dos meses de asistencia/correcciones desde entrega. No confundir esto con hosting gratuito o mantenimiento obligatorio.

## Requisitos trazables (Fase 1)
| ID | Alcance | Evidencia de aceptación |
|---|---|---|
| F1-01 | Página de entrada y dos flujos guiados (primeros lentes/renovación), fiel a la demo, móvil primero. | Ambos flujos funcionales; presentación no simulada. |
| F1-02 | Primeros lentes: captura con referencia física conocida y orientación por calibres numéricos. | Cámara real, captura, calibración válida, reintento y estimaciones identificadas. |
| F1-03 | Renovación: foto de montura puesta, ingreso manual de números de varilla, orientación mantener/subir/bajar. | Datos guardados, revisión y recomendación explicable o pendiente. |
| F1-04 | Catálogo piloto de 10–15 referencias enriquecidas, filtro por aro/puente y medidas disponibles. | Datos reales acordados, origen read-only, sin prometer disponibilidad. |
| F1-05 | Caso persistido, listado y detalle, filtro por ciudad/sucursal; administrador global y asesor con sedes asignadas. | Acceso por rol comprobado en servidor, consulta y revisión. |
| F1-06 | Continuidad en WhatsApp por destino configurable (ciudad o asesor), texto acordado y código de caso. | Registro previo al enlace, destino correcto, sin datos de menor en URL ni envío automático. |
| F1-07 | Revisión por especialista: medición física de referencia, correcciones, comentarios, confirmación profesional. | Original inmutable y revisión separada; comparación y estado. |
| F1-08 | Consentimiento, confidencialidad, privacidad, acceso controlado y condiciones de conservación/eliminación. | No captura previa a consentimiento; pruebas de acceso y eliminación. |
| F1-09 | Piloto en entorno acordado, acceso admin, guía, exportación estructurada, demostración, continuidad independiente del mantenimiento. | Checklist de entrega, restauración y exportación, prueba funcional firmada. |
| F1-10 | Evaluación orientativa de 20–30 casos (ideal 30–40, Chiki habló de invitar 50 madres). | Preparar mecanismo y guía, **no es umbral de aceptación**. |

Datos de entrada iniciales propuestos a validar: alias/nombre corto del niño, edad orientativa, ciudad, identificación/contacto mínimo del representante solo si Chiki lo necesita y lo autoriza; no pedir historial clínico. La madre debe poder entender cómo localizar el calibre. Solicitar plantillas de atención existentes y el método físico que los especialistas usan. Evitar convertir edad/circunferencia en ancho. La renovación necesita foto real para evaluar ajuste, no solo numeración.

## Exclusiones y gestión de cambio
No OCR, probador virtual 2D o 3D, CRM de clientes históricos/ventas/conversión, tracking por enlaces, campañas, sincronización con chats, automatización de atención, integración de stock/precios/facturación o rediseño WordPress, ni aprendizaje automático con fotos. No medición clínica garantizada. Botón de sitio/atribución corresponde a evolución futura salvo aprobación explícita. Un catálogo sin API válida exige acordar carga manual/exportación y plazo, no desarrollar scraping no autorizado. Tampoco incluir pagos, historias clínicas, multi-tenant o app móvil.

Futuro separado: Fase 2 base USD 200; ampliada USD 300 reemplaza a base e incluye CRM; fase 3 desde USD 250 para integración/preparación, 3D y lotes aparte; WordPress USD 300 referencial, conserva propiedad; mantenimiento opcional 20/35/45, integral 10h. No implementar ni contratar automáticamente.

## Fuente y precedencia
Contrato revisado, propuesta actualizada, transcripción del 02/12 y resumen del 12/12; este documento resume sin guardar PII fiscal ni conversaciones completas. Ante duda de una promesa verbal, Gabriel confirma por escrito antes de comprometer alcance. La precisión no fue garantizada por el contrato: corrige cualquier texto de la demo que sugiera lo contrario. La independencia del proveedor sí es importante; acordar forma de entrega técnica antes del lanzamiento.
