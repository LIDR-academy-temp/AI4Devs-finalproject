# DOC-FE-08 — Evitar que el teclado tape Ajustes

- **RF:** Transversal
- **Estado:** descartado — sin campos que comprobar desde el 2026-12-06: los únicos campos de texto de Ajustes eran los de Traccar, que salen con los localizadores GPS ([ADR-0155](../adr/0155-sin-localizadores-gps-en-la-primera-version.md)). `KeyboardAvoidingView` se queda en `src/app/acerca.tsx` para un campo futuro; la aceptación se vuelve a comprobar en el móvil si Ajustes vuelve a tener uno
- **Tipo:** frontend
- **Origen:** P25

**Aceptación:** el campo activo permanece visible en Android edge-to-edge y un botón se puede tocar con el teclado abierto.
