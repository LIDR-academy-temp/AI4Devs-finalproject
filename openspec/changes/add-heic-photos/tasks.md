# Tasks

> **Fase 2.** Requiere `add-dive-photos` implementado y archivado.

## 1. Backend

- [ ] 1.1 Añadir `heic-convert` al backend; verificar que `pnpm install` y `pnpm --filter backend build` terminan sin errores en Windows y en Linux
- [ ] 1.2 Añadir las marcas HEIF a la detección por firma y la conversión HEIC → JPEG en un *worker thread* (design §2); verificar con Jest la detección, la orientación y la ausencia de metadatos en la salida, y con una prueba e2e la subida de un HEIC

## 2. Frontend

- [ ] 2.1 Aceptar HEIC en el selector, con el icono y el nombre cuando no hay miniatura, y actualizar los formatos admitidos en los textos de `photos`; verificar con Vitest el icono y el texto de formatos en los dos idiomas

## 3. Pruebas en navegador y comprobación final

- [ ] 3.1 Añadir a Playwright crear una inmersión con un JPEG y un HEIC y verlas en la ficha; verificar que pasa en los seis proyectos de navegador
- [ ] 3.2 Probar a mano con fotos reales de un iPhone en HEIC; verificar que se ven bien orientadas y sin GPS
- [ ] 3.3 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
