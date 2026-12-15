# 04 — Flujos funcionales

Orden inicial propuesto a contrastar contra demo real: home → elegir recorrido → datos mínimos/ciudad → consentimiento → captura o datos de montura → revisar estimación y sugerencias → confirmar solicitud → código y WhatsApp. No forzar un login para madres. Si el demo tiene orden diferente, conservar su interacción donde no choque con privacidad y reglas. No crear una cuenta clínica ni ficha CRM en fase 1.

## Primeros lentes
1. Elegir flujo y ciudad (incluye opción otras ciudades con destino acordado). Alias y edad orientativa, campos requeridos aprobados por Chiki. Mostrar que el representante debe estar presente y que no es diagnóstico.
2. Consentimiento explícito no preseleccionado; cargar MediaPipe y pedir permiso de cámara únicamente después de la acción del representante. Mostrar referencia sin información personal (tarjeta patrón de 85,60 mm de ancho si se confirma ese patrón), misma profundidad aproximada, buena luz, rostro frontal, sin cubrir ojos. Permitir repetir y marcar extremos del mismo borde largo de la tarjeta en la foto congelada. No almacenar video.
3. Procesar localmente. Si falta referencia o mala calidad, no emitir mm; ofrecer reintento, o caso pendiente de revisión manual solo si se acuerda con Chiki. En caso válido, mostrar dimensiones proyectadas orientativas, no «medida exacta»; dar calibres candidatos según reglas aprobadas. Permitir revisión antes de enviar.
4. Mostrar catálogo piloto compatible (no forzar recomendación si ninguno), permitir elección/consulta, registrar caso y presentar código. Si asesor no está configurado, registrar caso para revisión; ofrecer destino fallback solo si está autorizado.

## Renovación
1. Elegir flujo, ciudad y consentimiento. Guía visual de números de varilla; ingresar A (aro), DBL (puente), temple (longitud de varilla si legible). A y DBL son entradas clave; valores vacíos no son 0. Si no legible, no inventar; indicar revisión manual. Foto con montura actual para que un especialista evalúe el ajuste. No OCR en esta fase.
2. Orientación mantener/subir/bajar solo si hay reglas aprobadas y evidencia suficiente. Si se captura una foto sin referencia, no inferir mm nuevos. Recoger percepción de ajuste (estrecho/cómodo/suelto/no sabe) si Chiki lo aprueba; nunca diagnóstico. Seleccionar sugerencias reales o enviar a revisión. Guardar números originales, fuente, foto autorizada y resultado; revisión humana puede confirmar o corregir.

## Admin
Autenticación Filament. Administrador configura ciudades, sucursales, usuarios/asesores, asignaciones y destinos, y ve todo. Asesor ve solo casos/sucursales asignadas. Detalle incluye alias, recorrido, ciudad, códigos, timestamp, medidas, fuente/validez, imagen protegida, variantes seleccionadas; estado y notas. Registrar medida física real y método, corrección y recomendación profesional por separado (quién/cuándo). Filtros ciudad, sucursal, estado/recorrido; exportación estructurada con permisos. Ver `05` para estados propuestos.

## Navegación y contrato HTTP propuesto
`GET /` home, `GET /smartfit/first` y `/smartfit/renewal`, `GET /smartfit/options` solo configuraciones publicables, `GET /smartfit/catalog` solo fichas publicables, `POST /smartfit/cases` multipart (Form Request + CSRF + rate limit + idempotency); respuesta mínima `caseCode`, `status`, `whatsappUrl|null` tras transacción confirmada. Confirmación SSR vía redirect/session o estado Vue de respuesta, nunca endpoint de consulta pública por código. Nombres y URLs definitivas salen del inventario. Evitar duplicados por doble toque o timeout; reintento con misma clave, sin permitir enumeración de otros casos. Si hay error de servidor no mostrar código fantasma. Sin localStorage de datos personales; persistencia en memoria de isla y limpieza al finalizar/cerrar. Deshabilitar doble envío y avisar errores accesiblemente.

Estado de carga, cámara denegada, cámara inexistente, permiso revocado, mala iluminación, cara no detectada, múltiples caras, referencia inválida, sin candidatos, red caída, caso guardado sin WhatsApp: todos requieren texto específico y ruta de recuperación. Nunca simular éxito.
