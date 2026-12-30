# ADR-0002 · La SPA de React se sirve desde el mismo binario de Go

**Estado:** Aceptado · **Fecha:** 2026-12-05 · **Decide:** Israel Axel Zeromski

## Contexto
El front es una SPA de React + Vite. Hay que decidir dónde vive en producción y cómo se autentica contra la API, cuidando el tiempo del MVP y la seguridad de la sesión.

## Decisión
El build de la SPA se **embebe** en el binario de Go con `go:embed` y se sirve desde el mismo origen que la API (`/` para la SPA, `/api/v1` para la API). La sesión viaja en una cookie `HttpOnly`, `Secure` y `SameSite=Lax`. Se despliega un único contenedor en Fly.io.

## Alternativas descartadas
- **Front en un hosting estático aparte** (Vercel, Netlify) con la API en otro dominio: obliga a configurar CORS, a manejar la cookie entre dominios o a guardar un token en el navegador (expuesto a XSS), y suma un segundo despliegue.
- **Plantillas de Go + htmx:** un solo binario también, pero sin API JSON, que es lo que la entrega documenta y lo que permitiría una app móvil más adelante.

## Consecuencias
- ✅ Un solo despliegue y una sola URL.
- ✅ Sin CORS; la sesión nunca la toca JavaScript.
- ⚠️ Cualquier cambio del front exige volver a desplegar el binario (en CI son un par de minutos).
- ⚠️ El servidor tiene que devolver `index.html` para las rutas de la SPA que no son archivos ni `/api` (fallback del router del front).
