# Demos originales — referencias, no código de producción

Copiar la fuente local de los dos proyectos, sin modificar original ni arrastrar secretos, datos o build. Estructura:
```
demo/
  commercial/          # presentación interactiva, flujo y mock admin
  measurement-poc/     # cámara, landmarks, calibración, pruebas
  README.md
```
URLs: https://chiki-smartfit-deploy.vercel.app/ y https://smartfit-poc.vercel.app/.

Los directorios contienen inicialmente placeholders. Desde la app, usar `bash scripts/import-demos.sh --dry-run /ruta/real/commercial /ruta/real/poc` y revisar lista; luego `--apply`. No copiar una raíz que contenga la propia app. El script excluye dependencias, build, .git, .env, claves, archivos de DB, uploads y capturas típicas; no garantiza detección de todos los secretos ni licencias. Revisar manualmente archivos JS/config, imágenes, videos, fixtures, rutas de assets y `git diff --cached` antes del commit. Si hay fotos de niños o adultos en POC no autorizadas, no copiarlas. Si existen submódulos, documentar y no importarlos automáticamente. No subir demo pública con datos reales. No usar `npm install` en la raíz del app para las dependencias de las demos: revisar locks y portar dependencias concretas.

Paso 00: inventariar estructura, archivos de UI y captura, dependencias/licencias, cómo lanzar cada demo de forma local aislada, tokens y assets, mapeo de componentes y lógica simulada vs real. Crear `docs/visual-inventory.md` y `docs/demo-inventory.md`. No incluir contenido compilado en Vite app. Originales de demo permanecen referencia de solo lectura; nuevas implementaciones en `resources/`, tests y `app/`.
