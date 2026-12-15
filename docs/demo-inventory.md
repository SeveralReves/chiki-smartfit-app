# Inventario técnico de las demos

Inspección del 15/12/2026. Las fuentes locales están en `~/Projects/SVR/chikilentes`, junto a `smartfit-app`. La importación con `scripts/import-demos.sh` cotejó 51 archivos en la presentación y 11 en el POC. Los SHA-256 de los 2636 archivos de las fuentes coincidieron antes y después. Dependencias instaladas, compilados y metadatos de Vercel quedaron fuera de las copias.

| Referencia | Copia | Dependencias fijadas en origen |
|---|---|---|
| `chiki-smartfit-demo` | [Presentación comercial](../demo/commercial/) | pnpm 10.33.1, Vue 3.5.43, Vue Router 5.3.1, GSAP 3.15.0, Vite 8.3.1, TypeScript 5.9.3, `vue-tsc` 2.2.12, `@vitejs/plugin-vue` 6.0.9, Tailwind y su plugin Vite 4.3.3. Lock `pnpm-lock.yaml`. Node 22.12+ según README y `>=20.19.0` según manifiesto; usar rama 22 conforme a ambos. |
| `smartfit-poc` | [POC de medición](../demo/measurement-poc/) | TypeScript 5.9.3 y Vite 7.3.7 en `package-lock.json`. Node `^20.19.0 \|\| >=22.12.0`. MediaPipe Tasks Vision 0.10.21 cargado desde jsDelivr en ejecución con WASM de esa versión, modelo Face Landmarker `float16/1` alojado por Google. |

### Ejecución aislada

Desde la raíz del proyecto, cada comando copia la referencia montada en solo lectura a un directorio del contenedor, instala desde el lock y sirve su compilación en loopback.

```bash
docker run --rm --user "$(id -u):$(id -g)" -p 127.0.0.1:5174:5173 \
  --mount "type=bind,src=$PWD/demo/commercial,dst=/reference,readonly" \
  node:22.23.5 sh -ec 'mkdir /tmp/demo; cp -a /reference/. /tmp/demo/; cd /tmp/demo; npx --yes pnpm@10.33.1 install --frozen-lockfile; npx --yes pnpm@10.33.1 build; npx --yes pnpm@10.33.1 preview --host 0.0.0.0 --port 5173 --strictPort'

docker run --rm --user "$(id -u):$(id -g)" -p 127.0.0.1:5175:5173 \
  --mount "type=bind,src=$PWD/demo/measurement-poc,dst=/reference,readonly" \
  node:22.23.5 sh -ec 'mkdir /tmp/demo; cp -a /reference/. /tmp/demo/; cd /tmp/demo; npm ci; npm run build; npm run preview -- --host 0.0.0.0 --port 5173 --strictPort'
```

La presentación abre en `http://localhost:5174` y el POC en `http://localhost:5175`. El acceso a cámara del POC usa contexto seguro de localhost o HTTPS. Ambos `build` incluyen comprobación TypeScript. Los manifiestos de origen carecen de scripts de pruebas unitarias o E2E.

### Presentación comercial

`src/main.ts` define las rutas, `App.vue` y `components/Brand.vue` contienen la marca y el marco común, y `views/` separa entrada, asistente, confirmación y panel. `src/data.ts` guarda casos ficticios en `localStorage`, deriva resultados por edad, filtra un catálogo simulado y prepara el mock administrativo. El modo presentación restaura ejemplos y ofrece atajos. El mock de captura carga retratos ficticios y la confirmación muestra una vista previa local del mensaje. Estas piezas sirven para identificar composición y estados. La app usará datos y validación del servidor, catálogo acordado, revisión humana y WhatsApp manual después de guardar el caso.

### POC de medición

- [`src/main.ts`](../demo/measurement-poc/src/main.ts) solicita la cámara frontal, actualiza la superposición con el video, congela una foto en un canvas e infiere sobre esa misma imagen. El marcado convierte la posición del clic de CSS a coordenadas intrínsecas del overlay. La implementación carece de compensación de recorte, bandas o espejo. Detiene los tracks al cerrar y conserva solo resultados numéricos en memoria, con un máximo de cinco ensayos.
- [`src/landmarker.ts`](../demo/measurement-poc/src/landmarker.ts) configura modo `VIDEO` y `numFaces: 1`, por lo que la selección de un resultado no demuestra que haya un único rostro presente. Convierte coordenadas normalizadas con el ancho y alto del fotograma. Mide ancho lateral proyectado entre 234 y 454 y distancia entre iris entre 468 y 473. Encuadre, tamaño y ángulos son heurísticas del POC pendientes de validación.
- [`src/measurements.ts`](../demo/measurement-poc/src/measurements.ts) usa distancia euclídea, escala por longitud conocida dividida entre longitud en píxeles, desviación estándar muestral y error absoluto medio. La referencia inicial de 85,60 mm es experimental. Distancia pupilar conocida y series de cinco capturas quedan como referencias del POC, sujetas a las decisiones de medición de la Fase 1. Sin referencia válida, el POC puede trabajar en píxeles.
- No se encontraron imágenes, videos ni modelos binarios en la fuente del POC. Antes de portar MediaPipe, queda pendiente verificar los permisos de redistribución del runtime, del WASM y del modelo concretos. El prototipo carga esos recursos de terceros al iniciar la detección.

Las versiones de estos snapshots describen las demos. El stack de la aplicación se registra por separado en [DECISIONS.md](DECISIONS.md).

La auditoría del bootstrap identificó un aviso alto para Vite 8.3.0–8.3.2, rango que incluye la versión del snapshot comercial. Para la revisión de esa referencia se usa el build en contenedor y el acceso local. La aplicación fija Vite 8.4.3 en su propio lock. La [guía de ejecución](13-local-docker.md) corresponde al stack de la aplicación.
