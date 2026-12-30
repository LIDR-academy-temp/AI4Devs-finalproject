# E1 — Cuenta y acceso

**Objetivo:** Que el usuario pueda registrarse, iniciar y cerrar sesión, recuperar su contraseña y darse de baja, y que el contenido quede protegido.

| Campo | Valor |
|---|---|
| Requisitos | RF-1 a RF-9, RF-61, RF-65 |
| Jobs-to-be-done | — |
| Historias | 15 |
| PRD | [`scubalog-mvp.md`](../../prd/scubalog-mvp.md) |

## Historias de usuario

| ID | Historia | PRD |
|---|---|---|
| [HU-01](./HU-01-registro-email.md) | Como **visitante**, quiero registrarme con email y contraseña para tener una cuenta sin depender de un servicio externo. | RF-1 |
| [HU-02](./HU-02-registro-google.md) *(Fase 2)* | Como **visitante**, quiero registrarme con Google para crear mi cuenta sin tener que recordar otra contraseña. | RF-2 |
| [HU-03](./HU-03-nombre-usuario.md) | Como **visitante**, quiero elegir un nombre de usuario único y un nombre visible al registrarme para que otros me encuentren y me distingan. | RF-4 |
| [HU-04](./HU-04-informacion-datos.md) | Como **visitante**, quiero que se me informe del tratamiento de mis datos al registrarme para decidir si acepto. | RNF-9 |
| [HU-05](./HU-05-login-email.md) | Como **buceador**, quiero iniciar sesión con mi email y contraseña para acceder a mis inmersiones. | RF-5 |
| [HU-06](./HU-06-login-google.md) *(Fase 2)* | Como **buceador**, quiero iniciar sesión con Google para entrar más rápido. | RF-2, RF-5 |
| [HU-07](./HU-07-cuenta-unica.md) *(Fase 2)* | Como **buceador**, quiero llegar a la misma cuenta entre con email o con Google para no tener mi historial repartido. | RF-3, RF-6 |
| [HU-08](./HU-08-cerrar-sesion.md) | Como **buceador**, quiero cerrar sesión para que nadie más use mi cuenta en ese dispositivo. | RF-5 |
| [HU-09](./HU-09-recuperar-contrasena.md) *(Fase 2)* | Como **buceador** registrado con email, quiero recuperar mi contraseña con un enlace en mi correo para volver a entrar si la olvido. | RF-6 |
| [HU-10](./HU-10-contenido-protegido.md) | Como **buceador**, quiero que el contenido solo se vea con sesión iniciada para que mis inmersiones no estén abiertas a cualquiera. | RF-7 |
| [HU-11](./HU-11-usuario-bloqueado.md) *(Fase 2)* | Como **usuario bloqueado**, quiero ver un mensaje que me indique que mi cuenta está bloqueada para entender por qué no puedo entrar. | RF-8 |
| [HU-12](./HU-12-darse-de-baja.md) *(Fase 2)* | Como **buceador**, quiero darme de baja, con una confirmación previa, para que se borren mi cuenta y mis datos. | RF-9 |
| [HU-81](./HU-81-borrado-a-peticion.md) | Como **buceador**, quiero pedir que se borren mi cuenta y mis datos escribiendo a la dirección de contacto para ejercer mi derecho al borrado mientras no exista la baja en la aplicación. | RF-65, RNF-9 |
| [HU-77](./HU-77-cambiar-nombre-visible.md) *(Fase 2)* | Como **buceador**, quiero cambiar mi nombre visible para corregirlo o actualizarlo. | RF-61 |
| [HU-79](./HU-79-caducidad-sesion.md) | Como **buceador**, quiero que mi sesión caduque tras 2 horas de inactividad para que nadie use mi cuenta si dejo el dispositivo desatendido. | RF-5 |

## Tareas de la épica

| ID | Tarea | Relacionada con |
|---|---|---|
| T-1 | Redactar la información sobre el tratamiento de datos en español e inglés, antes de publicar. Debe indicar que el administrador ve el email de los usuarios (RF-53). | HU-04 |
| T-2 | Definir la dirección de contacto para pedir el borrado de la cuenta, que aparece en la información sobre los datos (MVP) y que verá también un usuario bloqueado (fase 2). | HU-81, HU-11 |

## Decisiones sobre los criterios

| ID | Pregunta | Decisión |
|---|---|---|
| Q-1 | ¿Se verifica el email al registrarse? | **No.** Fuera de alcance MVP. |
| Q-2 | ¿Una cuenta creada con Google puede añadir una contraseña? | **Sí** (RF-6). |
| Q-3 | ¿Cómo se da de baja un usuario bloqueado? | Hacerlo desde la aplicación queda **fuera de alcance MVP**. |
| Q-4 | ¿Se puede leer la información sobre los datos sin cuenta, como excepción a RF-7? | **No.** Se muestra solo dentro del registro. |
| Q-5 | ¿Puede darse de baja un administrador, aunque sea el único? | **Sí** (RF-9). |
