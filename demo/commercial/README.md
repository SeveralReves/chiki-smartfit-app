# Chiki SmartFit

Demo comercial de SVR Data Technologies para Chiki Lentes. Muestra cómo una familia podría explorar una talla de montura infantil y llevar sus favoritas a una asesora.

## Ejecutar

Con Node 22.12 o superior y pnpm 10:

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
pnpm preview
```

## Presentar

1. En el inicio, elige **Primeros lentes** o **Renovación**. Usa el perfil de ejemplo y, en renovación, las medidas de ejemplo.
2. Simula la captura, selecciona favoritas y confirma la solicitud. **Simular WhatsApp** muestra el mensaje en la demo.
3. Abre **Modo presentación → Panel administrativo**. Busca la solicitud por su identificador, revisa la talla y guarda una corrección, observación o feedback.
4. **Modo presentación → Restaurar datos iniciales** repone los cuatro casos de muestra en ese navegador.

El panel está en `/admin`, el catálogo en `/admin/catalogo` y el resultado de muestra en `/evaluacion/primeros-lentes?muestra=resultado`.

## Alcance de la demo

Las medidas y recomendaciones son simuladas y requieren revisión profesional. Las capturas usan retratos ficticios incluidos en el proyecto. El asistente usa alias de muestra, mantiene la cámara apagada y guarda las solicitudes mediante LocalStorage. Las imágenes y fuentes se sirven con la aplicación. La vista previa del mensaje se limita a un cuadro de diálogo local.

## Vercel

Importa esta carpeta como proyecto Vite. [vercel.json](./vercel.json) define el build, la carpeta `dist` y la reescritura necesaria para abrir rutas de Vue Router desde enlaces directos. La demo funciona sin variables de entorno. [Documentación de Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite)

Consulta la [dirección artística](./DESIGN.md) y las [capturas de revisión](./docs/revision-visual.md).
