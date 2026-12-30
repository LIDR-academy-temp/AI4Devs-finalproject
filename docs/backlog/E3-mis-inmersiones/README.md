# E3 — Mis inmersiones

**Objetivo:** Que el buceador consulte su historial en listado, en mapa y en ficha detallada.

| Campo | Valor |
|---|---|
| Requisitos | RF-23 a RF-28 |
| Jobs-to-be-done | JTBD-2 |
| Historias | 8 |
| PRD | [`scubalog-mvp.md`](../../prd/scubalog-mvp.md) |

## Historias de usuario

| ID | Historia | PRD |
|---|---|---|
| [HU-30](./HU-30-listado.md) | Como **buceador**, quiero ver el listado de mis inmersiones, de la más reciente a la más antigua, para repasar mi historial. | RF-23 |
| [HU-31](./HU-31-estado-en-listado.md) | Como **buceador**, quiero distinguir en el listado cuáles son públicas, privadas u ocultas por moderación para saber qué ven los demás. | RF-24 |
| [HU-32](./HU-32-mapa.md) | Como **buceador**, quiero ver mis inmersiones en un mapa para saber dónde he buceado. | RF-25 |
| [HU-33](./HU-33-ficha.md) | Como **buceador**, quiero abrir la ficha de una inmersión desde el listado o el mapa para consultar todos sus datos y el país. | RF-26, RF-27 |
| [HU-34](./HU-34-fotos-en-ficha.md) | Como **buceador**, quiero ver las fotos en la ficha para revivir la inmersión. | RF-27 |
| [HU-35](./HU-35-video-en-ficha.md) *(Fase 2)* | Como **buceador**, quiero reproducir el vídeo dentro de la ficha para verlo sin salir de la aplicación. | RF-17, RF-27 |
| [HU-36](./HU-36-me-gusta-en-ficha.md) *(Fase 2)* | Como **buceador**, quiero ver cuántos "me gusta" tiene una inmersión para saber cómo se valora. | RF-27 |
| [HU-37](./HU-37-inmersion-oculta.md) *(Fase 2)* | Como **buceador**, quiero seguir viendo una inmersión mía que ha sido ocultada, marcada como tal, para saber que los demás ya no la ven. | RF-28 |

## Decisiones sobre los criterios

| ID | Pregunta | Decisión |
|---|---|---|
| Q-1 | Si una inmersión está oculta y es privada, ¿qué estado se muestra? | **Los dos** (RF-24). |
| Q-2 | ¿Ofrece compartir una inmersión oculta? | **No** (RF-44). |
| Q-3 | ¿Cuenta el «me gusta» de un usuario bloqueado? | **Sí** (RF-54). |
| Q-4 | ¿Se puede filtrar o buscar en las inmersiones propias? | **No.** Fuera de alcance MVP. |
| Q-5 | ¿Ve el autor quién ha dado «me gusta»? | **No**, solo el número (RF-27). |
