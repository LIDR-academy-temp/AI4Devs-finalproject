# E8 — Idiomas

**Objetivo:** Que la interfaz esté disponible en español e inglés.

| Campo | Valor |
|---|---|
| Requisitos | RF-55 a RF-58 |
| Jobs-to-be-done | — |
| Historias | 4 |
| PRD | [`scubalog-mvp.md`](../../prd/scubalog-mvp.md) |

## Historias de usuario

| ID | Historia | PRD |
|---|---|---|
| [HU-68](./HU-68-interfaz-dos-idiomas.md) | Como **buceador**, quiero usar toda la interfaz en español o en inglés para entender la aplicación. | RF-55 |
| [HU-69](./HU-69-cambiar-idioma.md) *(Fase 2)* | Como **buceador**, quiero cambiar el idioma y que se recuerde para no elegirlo cada vez. | RF-56 |
| [HU-70](./HU-70-idioma-primera-visita.md) | Como **visitante**, quiero que la primera visita use el idioma de mi navegador, o inglés si no está disponible, para entenderla desde el principio. | RF-57 |
| [HU-71](./HU-71-contenido-sin-traducir.md) | Como **buceador**, quiero que los títulos y notas se muestren tal como se escribieron para leer las palabras de su autor. | RF-58 |

## Decisiones sobre los criterios

| ID | Pregunta | Decisión |
|---|---|---|
| Q-1 | ¿El idioma elegido acompaña a la cuenta en otros dispositivos? | **Sí** (RF-56). |
| Q-2 | Con varios idiomas en el navegador, ¿cuál se usa? | **El primero de la lista que sea español o inglés** (RF-57). |
| Q-3 | ¿Puede un visitante cambiar el idioma y se recuerda en ese navegador? | **Sí** (RF-56). |
| Q-4 | ¿Cuál manda entre el del visitante y el de la cuenta? | **Al registrarse, el que se usa; al iniciar sesión, el de la cuenta** (RF-56). |
| Q-5 | ¿Mapas y búsqueda de lugares en el idioma elegido? | **Sí**, cuando el servicio de mapas lo ofrezca (RF-55). |
