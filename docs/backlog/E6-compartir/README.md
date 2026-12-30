# E6 — Compartir

**Objetivo:** Que el buceador comparta sus inmersiones públicas en WhatsApp y Facebook.

| Campo | Valor |
|---|---|
| Requisitos | RF-43 a RF-47 |
| Jobs-to-be-done | JTBD-6 |
| Historias | 7 |
| PRD | [`scubalog-mvp.md`](../../prd/scubalog-mvp.md) |

## Historias de usuario

| ID | Historia | PRD |
|---|---|---|
| [HU-53](./HU-53-compartir-whatsapp.md) | Como **buceador**, quiero compartir una inmersión mía pública por WhatsApp para enseñarla a mis contactos. | RF-43 |
| [HU-54](./HU-54-compartir-facebook.md) | Como **buceador**, quiero compartir una inmersión mía pública en Facebook para enseñarla a mi red. | RF-43 |
| [HU-55](./HU-55-privada-sin-compartir.md) | Como **buceador**, quiero que una inmersión privada no ofrezca compartir para no exponerla por error. | RF-44 |
| [HU-56](./HU-56-vista-previa-del-mensaje.md) | Como **buceador**, quiero que el enlace compartido muestre título, primera foto y país en el mensaje para que invite a abrirlo. | RF-45 |
| [HU-57](./HU-57-vista-previa-visitante.md) | Como **visitante**, quiero ver una vista previa de la inmersión que me han compartido para decidir si me registro. | RF-46 |
| [HU-58](./HU-58-llegar-a-la-ficha.md) | Como **visitante**, quiero llegar a la ficha compartida después de registrarme o iniciar sesión para no tener que buscarla. | RF-46 |
| [HU-59](./HU-59-no-disponible.md) | Como **visitante**, quiero ver un aviso de "inmersión no disponible" para entender por qué el enlace no muestra nada. | RF-47 |

## Decisiones sobre los criterios

| ID | Pregunta | Decisión |
|---|---|---|
| Q-1 | ¿En qué idioma aparece el país en la vista previa del mensaje? | **El del autor** al compartir (RF-45). |
| Q-2 | ¿Se usa una imagen genérica si no hay fotos? | **Sí** (RF-45). |
| Q-3 | ¿La vista previa muestra el autor? | **No** (RF-46). |
| Q-4 | ¿Se puede copiar el enlace o compartir con otras aplicaciones? | **No.** Fuera de alcance MVP. |
| Q-5 | ¿Qué lleva el mensaje preparado de WhatsApp? | **El título y el enlace** (RF-45). |
