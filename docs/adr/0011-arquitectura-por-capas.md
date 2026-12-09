# ADR-0011: Organizar el código por capas, hacia una arquitectura hexagonal

- **Estado:** Aceptada. Ampliada por [ADR-0113](0113-spotcam-camara-dentro-de-daspot.md): la cámara sale del caso de uso (`diario.ts` ya no importa `expo-image-picker`); y por [ADR-0114](0114-pdf-de-una-ruta.md): el PDF de una ruta, con dominio (`pdfRuta.ts`), caso de uso (`rutaEnPdf.ts`) y adaptador (`pdf.ts`). Sustituida en parte por [ADR-0152](0152-capas-reales-y-puertos-implicitos-hasta-publicar.md): las capas reales (con la presentación pura y las raíces de composición), puerto ya para la ubicación y la cámara, y los demás implícitos hasta publicar
- **Fecha:** 2026-11-11

## Contexto

El PRD pide una arquitectura hexagonal (puertos y adaptadores): un dominio que no conozca React Native, SQLite ni servicios externos, y adaptadores intercambiables (galería, base de datos, mapa y, más adelante, Cloudflare). La primera versión mezclaba en las pantallas la lógica con Expo y SQLite.

## Decisión

Separar el código en capas por módulo:

- **Dominio**, `src/asignacion.ts`: reglas puras en TypeScript (a qué spot pertenece un punto, distancias, círculo del radio, día de una visita), sin importar nada de Expo.
- **Casos de uso**, `src/diario.ts` e `src/importar.ts`: hacer foto o vídeo, añadir a un spot, crear, editar o borrar spots, importar la galería.
- **Adaptadores de salida**: `src/db.ts` (SQLite) y `src/galeria.ts` (`expo-media-library`).
- **Adaptadores de entrada**: las pantallas de `src/app/` y los componentes de `src/componentes/`.

Los puertos son de momento implícitos: las funciones de cada módulo, sin interfaces formales.

## Consecuencias

- El dominio se prueba con Node, sin móvil.
- Cuando entren la publicación (Cloudflare) o la cámara propia habrá que formalizar los puertos como interfaces, para cambiar de adaptador sin tocar los casos de uso.
- Algo más de archivos que en un único `App.tsx`.

