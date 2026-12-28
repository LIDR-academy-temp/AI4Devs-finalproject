# E7 — Administración

**Objetivo:** Que el administrador modere el contenido público y gestione usuarios.

| Campo | Valor |
|---|---|
| Requisitos | RF-48 a RF-54, RF-62, RF-63 |
| Jobs-to-be-done | JTBD-7 |
| Historias | 9 |
| PRD | [`scubalog-mvp.md`](../../prd/scubalog-mvp.md) |

## Historias de usuario

| ID | Historia | PRD |
|---|---|---|
| [HU-60](./HU-60-acceso-administracion.md) *(Fase 2)* | Como **administrador**, quiero que solo mi rol acceda a la administración para que nadie más modere ni gestione usuarios. | RF-48, RF-62 |
| [HU-61](./HU-61-ocultar-inmersion.md) *(Fase 2)* | Como **administrador**, quiero ocultar una inmersión pública para retirar contenido inapropiado de la vista de los demás, aunque su autor la edite o cambie su visibilidad. | RF-49 |
| [HU-62](./HU-62-volver-a-mostrar.md) *(Fase 2)* | Como **administrador**, quiero volver a mostrar una inmersión que oculté para deshacer una moderación. | RF-50 |
| [HU-63](./HU-63-eliminar-inmersion.md) *(Fase 2)* | Como **administrador**, quiero eliminar definitivamente una inmersión pública para suprimir contenido inaceptable. | RF-51 |
| [HU-64](./HU-64-privadas-fuera-de-moderacion.md) *(Fase 2)* | Como **buceador**, quiero que el administrador no pueda ver ni moderar mis inmersiones privadas para confiar en que son solo mías. | RF-52 |
| [HU-65](./HU-65-listado-usuarios.md) *(Fase 2)* | Como **administrador**, quiero consultar el listado de usuarios para localizar a quien necesito gestionar. | RF-53 |
| [HU-66](./HU-66-bloquear-usuario.md) *(Fase 2)* | Como **administrador**, quiero bloquear a un usuario para cerrar su sesión, impedirle volver a entrar y dejar de mostrar sus inmersiones. | RF-8, RF-53, RF-54 |
| [HU-67](./HU-67-desbloquear-usuario.md) *(Fase 2)* | Como **administrador**, quiero desbloquear a un usuario para devolverle el acceso y la visibilidad de sus inmersiones. | RF-53, RF-54 |
| [HU-78](./HU-78-listado-ocultas.md) *(Fase 2)* | Como **administrador**, quiero consultar el listado de inmersiones ocultas para revisarlas y volver a mostrarlas o eliminarlas. | RF-63 |

## Decisiones sobre los criterios

| ID | Pregunta | Decisión |
|---|---|---|
| Q-1 | ¿Puede un administrador bloquearse a sí mismo o bloquear a otro administrador? | **No** (RF-53). |
| Q-2 | ¿Puede abrir la ficha completa de una inmersión oculta? | **Sí**, desde las pantallas de administración (RF-49, RF-63). |
| Q-3 | ¿Qué ve de cada usuario y por qué datos busca? | **Nombre de usuario, nombre visible, email y estado**; busca por los tres primeros (RF-53). |
| Q-4 | ¿Puede ver las inmersiones públicas de un usuario, también bloqueado? | **Sí**, y moderarlas (RF-53, RF-54). |
| Q-5 | ¿Qué acciones piden confirmación? | **Eliminar y bloquear** (RF-50, RF-51, RF-53). |
