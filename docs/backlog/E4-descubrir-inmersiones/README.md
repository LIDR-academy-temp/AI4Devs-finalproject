# E4 — Descubrir inmersiones

**Objetivo:** Que el buceador explore inmersiones públicas de otros con el feed, la búsqueda por usuario y el mapa.

| Campo | Valor |
|---|---|
| Requisitos | RF-29 a RF-36 |
| Jobs-to-be-done | JTBD-4 |
| Historias | 9 |
| PRD | [`scubalog-mvp.md`](../../prd/scubalog-mvp.md) |

## Historias de usuario

| ID | Historia | PRD |
|---|---|---|
| [HU-38](./HU-38-feed.md) | Como **buceador**, quiero ver un feed con las inmersiones públicas de otros, ordenadas por fecha de inmersión, para inspirarme. | RF-29, RF-30 |
| [HU-39](./HU-39-filtro-pais.md) | Como **buceador**, quiero filtrar el feed por país para explorar un destino. | RF-31 |
| [HU-40](./HU-40-filtro-titulo.md) *(Fase 2)* | Como **buceador**, quiero filtrar el feed por texto del título, sin preocuparme de mayúsculas ni acentos, para encontrar un sitio concreto. | RF-32 |
| [HU-41](./HU-41-combinar-filtros.md) *(Fase 2)* | Como **buceador**, quiero combinar los filtros de país y título para afinar los resultados. | RF-33 |
| [HU-42](./HU-42-buscar-usuarios.md) *(Fase 2)* | Como **buceador**, quiero buscar usuarios por una parte de su nombre de usuario o nombre visible para encontrar a alguien. | RF-34 |
| [HU-43](./HU-43-inmersiones-de-un-usuario.md) *(Fase 2)* | Como **buceador**, quiero ver las inmersiones públicas de un usuario concreto para saber dónde ha buceado. | RF-34 |
| [HU-44](./HU-44-mapa-publico.md) | Como **buceador**, quiero explorar en un mapa las inmersiones públicas de otros para descubrir destinos. | RF-35 |
| [HU-45](./HU-45-ficha-de-otro.md) | Como **buceador**, quiero abrir la ficha de una inmersión de otro desde el feed, la búsqueda o el mapa para ver sus detalles. | RF-27, RF-34, RF-35 |
| [HU-46](./HU-46-privadas-protegidas.md) | Como **buceador**, quiero que mis inmersiones privadas no aparezcan ni se puedan abrir desde otras cuentas para proteger mi privacidad. | RF-36 |

## Decisiones sobre los criterios

| ID | Pregunta | Decisión |
|---|---|---|
| Q-1 | ¿La lista de países muestra solo los que tienen inmersiones visibles? | **Sí** (RF-31). |
| Q-2 | ¿Aparece un usuario bloqueado en la búsqueda? | **No** (RF-34). |
| Q-3 | ¿Aparece un usuario sin inmersiones públicas? | **Sí** (RF-34). |
| Q-4 | ¿Se aplican los filtros de país y título al mapa público? | **Sí** (RF-35). |
| Q-5 | ¿Qué pantalla se ve al entrar? | **El feed** (RF-29). |
