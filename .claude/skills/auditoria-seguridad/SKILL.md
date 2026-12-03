---
name: auditoria-seguridad
description: Audita la seguridad del repositorio con el subagente security-auditor, reproduce cada hallazgo con una prueba en rojo y lo arregla. Usar antes de cada entrega o al tocar sesión, cabeceras, rate limiting, GitHub o claves.
---

# Auditoría de seguridad

1. **Lanza el subagente por su tipo**: `security-auditor`, no `general-purpose`. Solo así es de solo lectura. Dale el alcance: el repositorio entero antes de una entrega, o los ficheros que toca el cambio.
2. **Lee el informe control a control.** Un «Cumple» sin `fichero:línea` no cuenta. Un hallazgo sin caso concreto es una sospecha: o se le busca el caso, o se descarta diciendo por qué.
3. **Reproduce cada hallazgo antes de arreglarlo (R-08)**, con una prueba que esté en rojo con el código de hoy: Vitest para el servidor, Playwright para lo que solo se ve en el navegador. Lo que no pueda ser una prueba lleva `Sin-prueba: <motivo>` en el commit.
4. **Arregla, y ve la prueba en verde.** Un `fix(seguridad): ...` por hallazgo; si varios comparten fichero, uno por grupo, y el cuerpo lista cada hallazgo con su prueba.
5. **Registra**: cada hallazgo en `docs/hallazgos.md` con su reproducción y lo que lo vigila, y su fila en la sección 2 de `docs/traceability.md`. Si la comprobación es nueva, su entrada en `scripts/mutaciones.mjs` (R-14).
6. **Lo que no se arregla** se dice: deuda en `docs/hallazgos.md`, con su motivo, y en «Lo que este PR NO arregla».

Nunca escribas un secreto para probar algo: los de prueba se generan al ejecutar o son falsos evidentes (`sk-or-v1-de-prueba`).
