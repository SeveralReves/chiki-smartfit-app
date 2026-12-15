# SmartFit POC

Prueba experimental de una sola pantalla para medir la proyección del rostro con una cámara y MediaPipe Face Landmarker.

## Ejecutar

Requiere Node.js 20.19+ en la rama 20 o 22.12+. Ejecuta `npm ci` y luego `npm run dev`. Abre la URL de localhost que muestra Vite. `npm run build` comprueba TypeScript y genera `dist/`. Usa `npm run preview` para revisar esa compilación.

En Vercel, importa el repositorio y selecciona la carpeta del proyecto. `vercel.json` configura Vite, el comando de compilación y el directorio de salida. Para probar desde un teléfono, abre la URL HTTPS del despliegue y concede permiso a la cámara. Una URL HTTP con una IP de la red local normalmente no permite el acceso a la cámara.

## Prueba física

1. Pon la cámara a la altura de los ojos y mira al lente. Espera a que el indicador confirme que el rostro está centrado y frontal.
2. En modo **Referencia física**, usa una tarjeta de ancho medido (el valor inicial es 85,60 mm). Sostenla junto a la cara, paralela a la imagen y a la altura de profundidad de los puntos que quieres medir. Captura la foto y marca las dos esquinas del mismo borde largo.
3. Introduce, si las tienes, mediciones físicas del ancho entre los puntos laterales marcados y de la distancia pupilar binocular. Guarda la medición y repite hasta completar cinco tomas de la misma persona. Recoloca la referencia entre tomas para evaluar la repetibilidad. El método y la longitud de la referencia se mantienen durante la serie.
4. En modo **Distancia pupilar conocida**, introduce una medición física de la distancia pupilar. Ese valor fija la escala y solo el ancho facial admite validación. La distancia entre iris se muestra en píxeles. El modo **Sin referencia** permite guardar una serie completa en píxeles.

Las coordenadas x/y normalizadas se multiplican por el ancho y el alto del fotograma. El ancho facial es la distancia 2D entre los landmarks 234 y 454 y la distancia entre iris usa los landmarks 468 y 473. El factor de escala de cada foto es la longitud conocida en mm dividida por la longitud de la referencia en píxeles. La diferencia Δ es estimación menos medición física. La variación es la desviación estándar muestral y el error absoluto medio promedia el valor absoluto de las diferencias de cada captura.

## Limitaciones y privacidad

Los puntos laterales son un ancho facial proyectado y pueden diferir de los puntos anatómicos usados al medir físicamente. La perspectiva y el acortamiento por giro de la cabeza o de la tarjeta cambian las distancias proyectadas. Una referencia más cerca de la cámara que el rostro tiende a subestimar la medida facial. El enfoque, la iluminación, la resolución, la mirada y el marcado manual afectan la repetibilidad. El indicador es heurístico: combina encuadre, proporción del rostro, inclinación estimada por la matriz facial y ángulo entre iris.

La inferencia se ejecuta en el navegador. La biblioteca y WASM se descargan de jsDelivr y el modelo, de Google. La foto existe temporalmente en un canvas y se descarta al guardar o repetir. Solo los resultados numéricos de la serie quedan en memoria mientras la página está abierta.

- [MediaPipe Face Landmarker para web](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker?tab=Web)
- [Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite)
