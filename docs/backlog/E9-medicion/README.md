# E9 — Medición

**Objetivo:** Que se puedan contar los eventos clave del MVP para evaluarlo.

| Campo | Valor |
|---|---|
| Requisitos | RF-59 a RF-60 |
| Jobs-to-be-done | — |
| Historias | 5 |
| PRD | [`scubalog-mvp.md`](../../prd/scubalog-mvp.md) |

## Historias de usuario

| ID | Historia | PRD |
|---|---|---|
| [HU-72](./HU-72-contar-registros.md) *(Fase 2)* | Como **responsable de producto**, quiero que se cuenten los registros por método para saber cómo llegan los usuarios. | RF-59 |
| [HU-73](./HU-73-contar-inmersiones.md) *(Fase 2)* | Como **responsable de producto**, quiero que se cuenten las inmersiones creadas por visibilidad para saber cuánto contenido público se genera. | RF-59 |
| [HU-74](./HU-74-contar-compartir.md) *(Fase 2)* | Como **responsable de producto**, quiero que se cuenten las veces que se pulsa compartir en cada red para conocer la intención de compartir. | RF-59 |
| [HU-75](./HU-75-contar-registros-vista-previa.md) *(Fase 2)* | Como **responsable de producto**, quiero que se cuenten los registros iniciados y completados desde una vista previa para saber si compartir atrae usuarios. | RF-59 |
| [HU-76](./HU-76-totales-semanales.md) *(Fase 2)* | Como **responsable de producto**, quiero consultar los totales semanales de esos eventos para evaluar el MVP. | RF-60 |

## Decisiones sobre los criterios

| ID | Pregunta | Decisión |
|---|---|---|
| Q-1 | ¿Cuándo es «iniciado» un registro desde una vista previa? | **Al pulsar para registrarse, una vez por visita**; iniciar sesión no cuenta (RF-59). |
| Q-2 | ¿Se cuentan también los completados desde una vista previa? | **Sí** (RF-59). |
| Q-3 | ¿Se mantienen los totales tras una baja o una eliminación? | **Sí**, sin datos personales (RF-60). |
| Q-4 | ¿Cuentan las acciones de los administradores? | **Sí** (RF-59). |
| Q-5 | ¿Cómo se delimita una semana? | **De lunes a domingo, en horario UTC** (RF-60). |
