# Historias de usuario — ScubaLog MVP

| Campo | Valor |
|---|---|
| Fecha | 2026-12-28 |
| Base | [`scubalog-mvp.md`](./scubalog-mvp.md), versión 1.77 |
| Estado | Criterios de aceptación revisados en todas las épicas (E1 a E9). Están en [`../backlog/`](../backlog/) |

- **HU-xx:** historia dentro del MVP, con los requisitos del PRD que la respaldan.
- **HU-xx *(Fase 2)*:** historia aplazada a la fase 2 (§4.3 del PRD). Se mantiene con sus criterios para implementarla después.
- **FA-xx:** historia **fuera de alcance MVP**. No se implementa.
- Los requisitos no funcionales son transversales y no se convierten en historias, salvo cuando implican algo que el usuario ve o hace.
- El rol **responsable de producto** (E9) no es un usuario de la aplicación del §2.1 del PRD: representa a quien evalúa el MVP.

---

## E1 — Cuenta y acceso

| ID | Historia | PRD |
|---|---|---|
| HU-01 | Como **visitante**, quiero registrarme con email y contraseña para tener una cuenta sin depender de un servicio externo. | RF-1 |
| HU-02 *(Fase 2)* | Como **visitante**, quiero registrarme con Google para crear mi cuenta sin tener que recordar otra contraseña. | RF-2 |
| HU-03 | Como **visitante**, quiero elegir un nombre de usuario único y un nombre visible al registrarme para que otros me encuentren y me distingan. | RF-4 |
| HU-04 | Como **visitante**, quiero que se me informe del tratamiento de mis datos al registrarme para decidir si acepto. | RNF-9 |
| HU-05 | Como **buceador**, quiero iniciar sesión con mi email y contraseña para acceder a mis inmersiones. | RF-5 |
| HU-06 *(Fase 2)* | Como **buceador**, quiero iniciar sesión con Google para entrar más rápido. | RF-2, RF-5 |
| HU-07 *(Fase 2)* | Como **buceador**, quiero llegar a la misma cuenta entre con email o con Google para no tener mi historial repartido. | RF-3, RF-6 |
| HU-08 | Como **buceador**, quiero cerrar sesión para que nadie más use mi cuenta en ese dispositivo. | RF-5 |
| HU-79 | Como **buceador**, quiero que mi sesión caduque tras 2 horas de inactividad para que nadie use mi cuenta si dejo el dispositivo desatendido. | RF-5 |
| HU-09 *(Fase 2)* | Como **buceador** registrado con email, quiero recuperar mi contraseña con un enlace en mi correo para volver a entrar si la olvido. | RF-6 |
| HU-10 | Como **buceador**, quiero que el contenido solo se vea con sesión iniciada para que mis inmersiones no estén abiertas a cualquiera. | RF-7 |
| HU-11 *(Fase 2)* | Como **usuario bloqueado**, quiero ver un mensaje que me indique que mi cuenta está bloqueada para entender por qué no puedo entrar. | RF-8 |
| HU-12 *(Fase 2)* | Como **buceador**, quiero darme de baja, con una confirmación previa, para que se borren mi cuenta y mis datos. | RF-9 |
| HU-81 | Como **buceador**, quiero pedir que se borren mi cuenta y mis datos escribiendo a la dirección de contacto para ejercer mi derecho al borrado mientras no exista la baja en la aplicación. | RF-65, RNF-9 |
| HU-77 *(Fase 2)* | Como **buceador**, quiero cambiar mi nombre visible para corregirlo o actualizarlo. | RF-61 |

## E2 — Registro de inmersiones

| ID | Historia | PRD |
|---|---|---|
| HU-13 | Como **buceador**, quiero crear una inmersión con sus datos obligatorios para guardarla en mi historial. | RF-10 |
| HU-14 | Como **buceador**, quiero que se me indique qué campo obligatorio falta para poder completar el registro. | RF-11 |
| HU-15 | Como **buceador**, quiero que se me avise si la fecha, la duración o la profundidad no son válidas para no guardar datos erróneos. | RF-22 |
| HU-16 | Como **buceador**, quiero marcar un punto en el mapa para indicar dónde buceé. | RF-13 |
| HU-17 | Como **buceador**, quiero buscar un lugar por su nombre para situar el punto sin recorrer todo el mapa. | RF-13 |
| HU-18 *(Fase 2)* | Como **buceador**, quiero que el país se asigne solo, también si buceé mar adentro, para no tener que indicarlo. | RF-14 |
| HU-19 | Como **buceador**, quiero elegir el tipo de gas (Aire, Nitrox o Trimix) para dejar constancia de con qué buceé. | RF-15 |
| HU-20 | Como **buceador**, quiero poder indicar los porcentajes de la mezcla en Nitrox o Trimix para registrarla con detalle cuando lo sé. | RF-15, RF-22 |
| HU-21 | Como **buceador**, quiero añadir la hora, el centro de buceo, el compañero y notas para recordar mejor la inmersión. | RF-12 |
| HU-22 | Como **buceador**, quiero adjuntar hasta 5 fotos tal como salen de mi móvil o cámara para ilustrar la inmersión sin convertirlas. En el MVP, en JPEG o PNG; las HEIC, en la fase 2. | RF-16 |
| HU-23 | Como **buceador**, quiero saber por qué se rechaza una foto para poder corregirlo. | RF-16 |
| HU-24 *(Fase 2)* | Como **buceador**, quiero añadir un enlace de YouTube o Vimeo para incluir el vídeo de la inmersión. | RF-17 |
| HU-25 | Como **buceador**, quiero elegir si una inmersión nueva es pública o privada, con pública por defecto, para controlar quién la ve. | RF-18 |
| HU-26 | Como **buceador**, quiero editar los datos de mis inmersiones para corregir errores o completarlas. | RF-19 |
| HU-27 | Como **buceador**, quiero cambiar la visibilidad de una inmersión ya guardada para mostrarla u ocultarla cuando quiera. | RF-19 |
| HU-28 | Como **buceador**, quiero eliminar una inmersión mía, con una confirmación previa, para quitarla sin borrarla por error. | RF-20 |
| HU-29 | Como **buceador**, quiero que nadie más pueda editar ni eliminar mis inmersiones para que mi historial sea fiable. | RF-21 |
| HU-80 | Como **buceador**, quiero que se me proponga el país del lugar y poder elegirlo o corregirlo para que la inmersión quede en el país correcto aunque el mapa no lo sepa. | RF-64 |

## E3 — Mis inmersiones

| ID | Historia | PRD |
|---|---|---|
| HU-30 | Como **buceador**, quiero ver el listado de mis inmersiones, de la más reciente a la más antigua, para repasar mi historial. | RF-23 |
| HU-31 | Como **buceador**, quiero distinguir en el listado cuáles son públicas, privadas u ocultas por moderación para saber qué ven los demás. | RF-24 |
| HU-32 | Como **buceador**, quiero ver mis inmersiones en un mapa para saber dónde he buceado. | RF-25 |
| HU-33 | Como **buceador**, quiero abrir la ficha de una inmersión desde el listado o el mapa para consultar todos sus datos y el país. | RF-26, RF-27 |
| HU-34 | Como **buceador**, quiero ver las fotos en la ficha para revivir la inmersión. | RF-27 |
| HU-35 *(Fase 2)* | Como **buceador**, quiero reproducir el vídeo dentro de la ficha para verlo sin salir de la aplicación. | RF-17, RF-27 |
| HU-36 *(Fase 2)* | Como **buceador**, quiero ver cuántos "me gusta" tiene una inmersión para saber cómo se valora. | RF-27 |
| HU-37 *(Fase 2)* | Como **buceador**, quiero seguir viendo una inmersión mía que ha sido ocultada, marcada como tal, para saber que los demás ya no la ven. | RF-28 |

## E4 — Descubrir inmersiones

| ID | Historia | PRD |
|---|---|---|
| HU-38 | Como **buceador**, quiero ver un feed con las inmersiones públicas de otros, ordenadas por fecha de inmersión, para inspirarme. | RF-29, RF-30 |
| HU-39 | Como **buceador**, quiero filtrar el feed por país para explorar un destino. | RF-31 |
| HU-40 *(Fase 2)* | Como **buceador**, quiero filtrar el feed por texto del título, sin preocuparme de mayúsculas ni acentos, para encontrar un sitio concreto. | RF-32 |
| HU-41 *(Fase 2)* | Como **buceador**, quiero combinar los filtros de país y título para afinar los resultados. | RF-33 |
| HU-42 *(Fase 2)* | Como **buceador**, quiero buscar usuarios por una parte de su nombre de usuario o nombre visible para encontrar a alguien. | RF-34 |
| HU-43 *(Fase 2)* | Como **buceador**, quiero ver las inmersiones públicas de un usuario concreto para saber dónde ha buceado. | RF-34 |
| HU-44 | Como **buceador**, quiero explorar en un mapa las inmersiones públicas de otros para descubrir destinos. | RF-35 |
| HU-45 | Como **buceador**, quiero abrir la ficha de una inmersión de otro desde el feed, la búsqueda o el mapa para ver sus detalles. | RF-27, RF-34, RF-35 |
| HU-46 | Como **buceador**, quiero que mis inmersiones privadas no aparezcan ni se puedan abrir desde otras cuentas para proteger mi privacidad. | RF-36 |

## E5 — Interacción social

| ID | Historia | PRD |
|---|---|---|
| HU-47 *(Fase 2)* | Como **buceador**, quiero dar "me gusta" a una inmersión de otro para valorarla. | RF-37, RF-38, RF-40 |
| HU-48 *(Fase 2)* | Como **buceador**, quiero quitar mi "me gusta" para corregir mi valoración. | RF-37, RF-38 |
| HU-49 *(Fase 2)* | Como **buceador**, quiero guardar como favorita una inmersión de otro para recuperarla cuando planifique un viaje. | RF-39, RF-40 |
| HU-50 *(Fase 2)* | Como **buceador**, quiero quitar una inmersión de favoritas para mantener mi lista al día. | RF-39 |
| HU-51 *(Fase 2)* | Como **buceador**, quiero consultar mi listado de favoritas para volver a las inmersiones que me interesan. | RF-41 |
| HU-52 *(Fase 2)* | Como **buceador**, quiero que mis favoritas no muestren inmersiones que ya no están disponibles para no encontrar contenido inaccesible. | RF-42 |

## E6 — Compartir

| ID | Historia | PRD |
|---|---|---|
| HU-53 | Como **buceador**, quiero compartir una inmersión mía pública por WhatsApp para enseñarla a mis contactos. | RF-43 |
| HU-54 | Como **buceador**, quiero compartir una inmersión mía pública en Facebook para enseñarla a mi red. | RF-43 |
| HU-55 | Como **buceador**, quiero que una inmersión privada no ofrezca compartir para no exponerla por error. | RF-44 |
| HU-56 | Como **buceador**, quiero que el enlace compartido muestre título, primera foto y país en el mensaje para que invite a abrirlo. | RF-45 |
| HU-57 | Como **visitante**, quiero ver una vista previa de la inmersión que me han compartido para decidir si me registro. | RF-46 |
| HU-58 | Como **visitante**, quiero llegar a la ficha compartida después de registrarme o iniciar sesión para no tener que buscarla. | RF-46 |
| HU-59 | Como **visitante**, quiero ver un aviso de "inmersión no disponible" para entender por qué el enlace no muestra nada. | RF-47 |

## E7 — Administración

| ID | Historia | PRD |
|---|---|---|
| HU-60 *(Fase 2)* | Como **administrador**, quiero que solo mi rol acceda a la administración para que nadie más modere ni gestione usuarios. | RF-48, RF-62 |
| HU-61 *(Fase 2)* | Como **administrador**, quiero ocultar una inmersión pública para retirar contenido inapropiado de la vista de los demás, aunque su autor la edite o cambie su visibilidad. | RF-49 |
| HU-62 *(Fase 2)* | Como **administrador**, quiero volver a mostrar una inmersión que oculté para deshacer una moderación. | RF-50 |
| HU-78 *(Fase 2)* | Como **administrador**, quiero consultar el listado de inmersiones ocultas para revisarlas y volver a mostrarlas o eliminarlas. | RF-63 |
| HU-63 *(Fase 2)* | Como **administrador**, quiero eliminar definitivamente una inmersión pública para suprimir contenido inaceptable. | RF-51 |
| HU-64 *(Fase 2)* | Como **buceador**, quiero que el administrador no pueda ver ni moderar mis inmersiones privadas para confiar en que son solo mías. | RF-52 |
| HU-65 *(Fase 2)* | Como **administrador**, quiero consultar el listado de usuarios para localizar a quien necesito gestionar. | RF-53 |
| HU-66 *(Fase 2)* | Como **administrador**, quiero bloquear a un usuario para cerrar su sesión, impedirle volver a entrar y dejar de mostrar sus inmersiones. | RF-8, RF-53, RF-54 |
| HU-67 *(Fase 2)* | Como **administrador**, quiero desbloquear a un usuario para devolverle el acceso y la visibilidad de sus inmersiones. | RF-53, RF-54 |

## E8 — Idiomas

| ID | Historia | PRD |
|---|---|---|
| HU-68 | Como **buceador**, quiero usar toda la interfaz en español o en inglés para entender la aplicación. | RF-55 |
| HU-69 *(Fase 2)* | Como **buceador**, quiero cambiar el idioma y que se recuerde para no elegirlo cada vez. | RF-56 |
| HU-70 | Como **visitante**, quiero que la primera visita use el idioma de mi navegador, o inglés si no está disponible, para entenderla desde el principio. | RF-57 |
| HU-71 | Como **buceador**, quiero que los títulos y notas se muestren tal como se escribieron para leer las palabras de su autor. | RF-58 |

## E9 — Medición

| ID | Historia | PRD |
|---|---|---|
| HU-72 *(Fase 2)* | Como **responsable de producto**, quiero que se cuenten los registros por método para saber cómo llegan los usuarios. | RF-59 |
| HU-73 *(Fase 2)* | Como **responsable de producto**, quiero que se cuenten las inmersiones creadas por visibilidad para saber cuánto contenido público se genera. | RF-59 |
| HU-74 *(Fase 2)* | Como **responsable de producto**, quiero que se cuenten las veces que se pulsa compartir en cada red para conocer la intención de compartir. | RF-59 |
| HU-75 *(Fase 2)* | Como **responsable de producto**, quiero que se cuenten los registros iniciados y completados desde una vista previa para saber si compartir atrae usuarios. | RF-59 |
| HU-76 *(Fase 2)* | Como **responsable de producto**, quiero consultar los totales semanales de esos eventos para evaluar el MVP. | RF-60 |

---

## Fuera de alcance MVP

Todas están excluidas de forma explícita en el §4.2 del PRD, salvo FA-44, que ahora cubre HU-80.

| ID | Historia | Épica relacionada | Marca |
|---|---|---|---|
| FA-01 | Como **buceador**, quiero importar los logs de mi ordenador de buceo para no escribir mi historial a mano. | E2 | **Fuera de alcance MVP** |
| FA-02 | Como **buceador**, quiero subir archivos de vídeo para no depender de otra plataforma. | E2 | **Fuera de alcance MVP** |
| FA-03 | Como **buceador**, quiero enlazar vídeos de otras plataformas para usar la que prefiera. | E2 | **Fuera de alcance MVP** |
| FA-04 | Como **buceador**, quiero registrar la temperatura del agua y la visibilidad para describir las condiciones. | E2 | **Fuera de alcance MVP** |
| FA-05 | Como **buceador**, quiero usar pies para ver la profundidad en mi unidad habitual. | E2 | **Fuera de alcance MVP** |
| FA-06 | Como **buceador**, quiero filtrar por región o punto de inmersión para afinar la búsqueda de destino. | E4 | **Fuera de alcance MVP** |
| FA-07 | Como **buceador**, quiero seguir a otros usuarios para ver sus novedades. | E5 | **Fuera de alcance MVP** |
| FA-08 | Como **buceador**, quiero comentar inmersiones para preguntar o conversar. | E5 | **Fuera de alcance MVP** |
| FA-09 | Como **buceador**, quiero dar "me gusta" o guardar mis propias inmersiones para destacarlas. | E5 | **Fuera de alcance MVP** |
| FA-10 | Como **buceador**, quiero compartir en Instagram para llegar a mis seguidores de esa red. | E6 | **Fuera de alcance MVP** |
| FA-11 | Como **buceador**, quiero compartir una inmersión privada para enseñarla solo a quien yo elija. | E6 | **Fuera de alcance MVP** |
| FA-12 | Como **visitante**, quiero ver la ficha completa sin registrarme para consultarla sin crear una cuenta. | E6 | **Fuera de alcance MVP** |
| FA-13 | Como **buceador**, quiero denunciar una inmersión o un usuario para avisar de contenido inapropiado. | E7 | **Fuera de alcance MVP** |
| FA-14 | Como **buceador**, quiero recibir notificaciones, por ejemplo si se modera mi inmersión, para enterarme sin tener que revisarlo. | E7 | **Fuera de alcance MVP** |
| FA-15 | Como **administrador**, quiero ver y moderar inmersiones privadas para revisar todo el contenido. | E7 | **Fuera de alcance MVP** |
| FA-16 | Como **buceador**, quiero usar la aplicación en otros idiomas para leerla en el mío. | E8 | **Fuera de alcance MVP** |
| FA-17 | Como **buceador**, quiero una aplicación móvil nativa para instalarla desde la tienda. | — | **Fuera de alcance MVP** |
| FA-18 | Como **buceador**, quiero cambiar mi nombre de usuario para usar otro. | E1 | **Fuera de alcance MVP** |
| FA-19 | Como **administrador**, quiero dar o quitar el rol de administrador desde la aplicación para repartir la moderación. | E7 | **Fuera de alcance MVP** |
| FA-20 | Como **visitante**, quiero verificar mi email al registrarme para asegurar que la cuenta es mía. | E1 | **Fuera de alcance MVP** |
| FA-21 | Como **usuario bloqueado**, quiero darme de baja desde la aplicación para borrar mis datos. | E1 | **Fuera de alcance MVP** |
| FA-22 | Como **administrador**, quiero que ciertos nombres de usuario estén reservados para que nadie se haga pasar por el equipo. | E1 | **Fuera de alcance MVP** |
| FA-23 | Como **visitante**, quiero saber si un nombre de usuario está libre mientras lo escribo para no tener que reintentar el registro. | E1 | **Fuera de alcance MVP** |
| FA-24 | Como **buceador**, quiero que se me pida aceptar de nuevo la información sobre mis datos cuando cambie para saber qué ha variado. | E1 | **Fuera de alcance MVP** |
| FA-25 | Como **buceador**, quiero cerrar la sesión en todos mis dispositivos a la vez para proteger mi cuenta si pierdo uno. | E1 | **Fuera de alcance MVP** |
| FA-26 | Como **buceador**, quiero recibir el correo de recuperación en mi idioma para entenderlo. | E1 | **Fuera de alcance MVP** |
| FA-27 | Como **buceador**, quiero ver una confirmación y llegar al inicio de sesión tras cambiar mi contraseña para saber que se ha cambiado. | E1 | **Fuera de alcance MVP** |
| FA-28 | Como **buceador**, quiero que se limiten las peticiones repetidas de recuperación para que nadie sature mi correo. | E1 | **Fuera de alcance MVP** |
| FA-29 | Como **buceador**, quiero recibir un correo cuando cambie mi contraseña para detectar un acceso indebido. | E1 | **Fuera de alcance MVP** |
| FA-30 | Como **usuario bloqueado**, quiero ver el motivo del bloqueo para saber qué ha pasado. | E1 | **Fuera de alcance MVP** |
| FA-31 | Como **buceador**, quiero tener un plazo para arrepentirme de la baja para recuperar mi cuenta. | E1 | **Fuera de alcance MVP** |
| FA-32 | Como **buceador**, quiero descargar mis datos antes de darme de baja para conservarlos. | E1 | **Fuera de alcance MVP** |
| FA-33 | Como **responsable de producto**, quiero limitar cuántas veces se cambia el nombre visible para evitar abusos. | E1 | **Fuera de alcance MVP** |
| FA-34 | Como **buceador**, quiero recuperar lo que estaba escribiendo cuando caduca mi sesión para no repetirlo. | E1 | **Fuera de alcance MVP** |
| FA-35 | Como **buceador**, quiero que se me avise antes de que caduque mi sesión para no perder lo que estoy escribiendo. | E1 | **Fuera de alcance MVP** |
| FA-36 | Como **buceador**, quiero reordenar mis fotos o elegir la de la vista previa para decidir cómo se ve mi inmersión. | E2 | **Fuera de alcance MVP** |
| FA-37 | Como **buceador**, quiero duplicar una inmersión anterior para no repetir los datos que se mantienen. | E2 | **Fuera de alcance MVP** |
| FA-38 | Como **buceador**, quiero registrar una inmersión sin conexión para anotarla desde el barco. | E2 | **Fuera de alcance MVP** |
| FA-39 | Como **buceador**, quiero que los datos se validen mientras los escribo para corregirlos antes de guardar. | E2 | **Fuera de alcance MVP** |
| FA-40 | Como **buceador**, quiero que se me avise de valores poco habituales para revisarlos antes de guardar. | E2 | **Fuera de alcance MVP** |
| FA-41 | Como **buceador**, quiero usar mi ubicación actual para situar el punto sin buscarlo. | E2 | **Fuera de alcance MVP** |
| FA-42 | Como **buceador**, quiero escribir las coordenadas para situar el punto que anoté con un GPS. | E2 | **Fuera de alcance MVP** |
| FA-43 | Como **buceador**, quiero elegir un lugar que ya usé para no tener que volver a buscarlo. | E2 | **Fuera de alcance MVP** |
| FA-44 | Como **buceador**, quiero corregir el país asignado para arreglar un error cerca de una frontera. | E2 | **Incluida en el MVP** con HU-80 |
| FA-45 | Como **buceador**, quiero registrar varios gases o botellas, u otros gases, para reflejar inmersiones más complejas. | E2 | **Fuera de alcance MVP** |
| FA-46 | Como **buceador**, quiero anotar la capacidad y las presiones de la botella para conocer mi consumo. | E2 | **Fuera de alcance MVP** |
| FA-47 | Como **buceador**, quiero ver cálculos a partir de la mezcla, como la profundidad máxima operativa, para planificar mejor. | E2 | **Fuera de alcance MVP** |
| FA-48 | Como **buceador**, quiero ocultar las notas o el compañero de una inmersión pública para mostrar solo lo que yo elija. | E2 | **Fuera de alcance MVP** |
| FA-49 | Como **buceador**, quiero que se me sugieran centros o compañeros ya usados para no volver a escribirlos. | E2 | **Fuera de alcance MVP** |
| FA-50 | Como **buceador**, quiero retocar mis fotos o ponerles pie para presentarlas mejor. | E2 | **Fuera de alcance MVP** |
| FA-51 | Como **buceador**, quiero que las fotos demasiado grandes se reduzcan solas para no tener que hacerlo fuera de la aplicación. | E2 | **Fuera de alcance MVP** |
| FA-52 | Como **buceador**, quiero que se me avise si añado dos veces la misma foto para no repetirla. | E2 | **Fuera de alcance MVP** |
| FA-53 | Como **buceador**, quiero ver el vídeo antes de guardar para comprobar que es el correcto. | E2 | **Fuera de alcance MVP** |
| FA-54 | Como **buceador**, quiero elegir mi visibilidad por defecto para no tener que cambiarla en cada inmersión. | E2 | **Fuera de alcance MVP** |
| FA-55 | Como **buceador**, quiero publicar una inmersión sin mostrar el punto exacto para no revelar el lugar. | E2 | **Fuera de alcance MVP** |
| FA-56 | Como **buceador**, quiero ver o deshacer cambios ya guardados para recuperar datos anteriores. | E2 | **Fuera de alcance MVP** |
| FA-57 | Como **buceador**, quiero cambiar la visibilidad desde la ficha o el listado para hacerlo más rápido. | E2 | **Fuera de alcance MVP** |
| FA-58 | Como **buceador**, quiero cambiar la visibilidad de varias inmersiones a la vez para no hacerlo una por una. | E2 | **Fuera de alcance MVP** |
| FA-59 | Como **buceador**, quiero recuperar una inmersión eliminada durante un tiempo para deshacer un error. | E2 | **Fuera de alcance MVP** |
| FA-60 | Como **buceador**, quiero eliminar varias inmersiones a la vez para no hacerlo una por una. | E2 | **Fuera de alcance MVP** |
| FA-61 | Como **compañero de buceo**, quiero editar o compartir la autoría de una inmersión para completarla entre los dos. | E2 | **Fuera de alcance MVP** |
| FA-62 | Como **buceador**, quiero filtrar o buscar en mis inmersiones para encontrar una sin recorrer todo el historial. | E3 | **Fuera de alcance MVP** |
| FA-63 | Como **buceador**, quiero ver quién ha dado «me gusta» a mi inmersión para saber a quién le ha interesado. | E3 | **Fuera de alcance MVP** |
| FA-64 | Como **buceador**, quiero ordenar mis inmersiones por profundidad o país para compararlas. | E3 | **Fuera de alcance MVP** |
| FA-65 | Como **buceador**, quiero ver un resumen de mi historial para conocer mi experiencia acumulada. | E3 | **Fuera de alcance MVP** |
| FA-66 | Como **buceador**, quiero pasar de una ficha a la siguiente para repasar mi historial sin volver al listado. | E3 | **Fuera de alcance MVP** |
| FA-67 | Como **buceador**, quiero exportar o imprimir una ficha para conservarla fuera de la aplicación. | E3 | **Fuera de alcance MVP** |
| FA-68 | Como **buceador**, quiero hacer zoom en una foto para ver sus detalles. | E3 | **Fuera de alcance MVP** |
| FA-69 | Como **buceador**, quiero descargar las fotos de una inmersión para guardarlas en mi dispositivo. | E3 | **Fuera de alcance MVP** |
| FA-70 | Como **buceador**, quiero que el vídeo empiece en el momento que indica mi enlace para mostrar la parte que me interesa. | E3 | **Fuera de alcance MVP** |
| FA-71 | Como **buceador**, quiero ver cambiar los «me gusta» sin recargar la ficha para seguirlos en el momento. | E3 | **Fuera de alcance MVP** |
| FA-72 | Como **buceador**, quiero pedir que se revise una inmersión ocultada para poder explicar mi caso. | E3 | **Fuera de alcance MVP** |
| FA-73 | Como **buceador**, quiero ver y dar «me gusta» desde el feed para no tener que abrir cada ficha. | E4 | **Fuera de alcance MVP** |
| FA-74 | Como **buceador**, quiero que se me avise de inmersiones nuevas para verlas sin volver a cargar el feed. | E4 | **Fuera de alcance MVP** |
| FA-75 | Como **buceador**, quiero escribir el nombre de un país en el filtro para encontrarlo antes. | E4 | **Fuera de alcance MVP** |
| FA-76 | Como **buceador**, quiero ver cuántas inmersiones hay por país para elegir destino. | E4 | **Fuera de alcance MVP** |
| FA-77 | Como **buceador**, quiero buscar varias palabras en cualquier orden para encontrar un título sin recordarlo exacto. | E4 | **Fuera de alcance MVP** |
| FA-78 | Como **buceador**, quiero que la búsqueda tolere erratas para encontrar lo que busco aunque escriba mal. | E4 | **Fuera de alcance MVP** |
| FA-79 | Como **buceador**, quiero guardar mis combinaciones de filtros para no volver a elegirlas. | E4 | **Fuera de alcance MVP** |
| FA-80 | Como **buceador**, quiero ver una foto de perfil de cada usuario para reconocerlo. | E4 | **Fuera de alcance MVP** |
| FA-81 | Como **buceador**, quiero ver en un mapa las inmersiones de un usuario para ver de un vistazo dónde ha buceado. | E4 | **Fuera de alcance MVP** |
| FA-82 | Como **buceador**, quiero filtrar las inmersiones de un usuario por país o título para encontrar una concreta. | E4 | **Fuera de alcance MVP** |
| FA-83 | Como **buceador**, quiero buscar un lugar en el mapa público para ir directamente a una zona. | E4 | **Fuera de alcance MVP** |
| FA-84 | Como **buceador**, quiero abrir el punto en Google Maps para saber cómo llegar. | E4 | **Fuera de alcance MVP** |
| FA-85 | Como **buceador**, quiero compartir la inmersión de otro para enseñársela a mis contactos. | E6 | **Fuera de alcance MVP** |
| FA-86 | Como **buceador**, quiero filtrar mis favoritas por país o título para encontrar las de un destino. | E5 | **Fuera de alcance MVP** |
| FA-87 | Como **buceador**, quiero ver las inmersiones a las que he dado «me gusta» para volver a ellas. | E5 | **Fuera de alcance MVP** |
| FA-88 | Como **buceador**, quiero dar «me gusta» con un doble toque en la foto para hacerlo más rápido. | E5 | **Fuera de alcance MVP** |
| FA-89 | Como **buceador**, quiero organizar mis favoritas en listas para separarlas por viaje. | E5 | **Fuera de alcance MVP** |
| FA-90 | Como **buceador**, quiero anotar algo en una favorita para recordar por qué la guardé. | E5 | **Fuera de alcance MVP** |
| FA-91 | Como **buceador**, quiero quitar varias favoritas a la vez para limpiar mi lista más rápido. | E5 | **Fuera de alcance MVP** |
| FA-92 | Como **buceador**, quiero ver mis favoritas en un mapa para planificar un viaje. | E5 | **Fuera de alcance MVP** |
| FA-93 | Como **buceador**, quiero ordenar mis favoritas por fecha o país para encontrarlas mejor. | E5 | **Fuera de alcance MVP** |
| FA-94 | Como **buceador**, quiero copiar el enlace o compartirlo con otras aplicaciones para enviarlo por donde prefiera. | E6 | **Fuera de alcance MVP** |
| FA-95 | Como **buceador**, quiero compartir una inmersión desde mi listado para no tener que abrir su ficha. | E6 | **Fuera de alcance MVP** |
| FA-96 | Como **buceador**, quiero que se me ofrezca compartir al guardar para enviarla en ese momento. | E6 | **Fuera de alcance MVP** |
| FA-97 | Como **buceador**, quiero hacer pública una inmersión y compartirla en un solo paso para no tener que editarla antes. | E6 | **Fuera de alcance MVP** |
| FA-98 | Como **buceador**, quiero elegir la foto y el encuadre de la vista previa para que el mensaje sea más atractivo. | E6 | **Fuera de alcance MVP** |
| FA-99 | Como **visitante**, quiero llegar a la ficha compartida después de recuperar mi contraseña para no tener que abrir otra vez el enlace. | E6 | **Fuera de alcance MVP** |
| FA-100 | Como **administrador**, quiero bloquear a otro administrador para frenarle sin esperar al equipo. | E7 | **Fuera de alcance MVP** |
| FA-101 | Como **administrador**, quiero consultar quién moderó o bloqueó y cuándo para revisar las decisiones. | E7 | **Fuera de alcance MVP** |
| FA-102 | Como **administrador**, quiero entrar con un segundo factor para proteger la administración si me roban la contraseña. | E7 | **Fuera de alcance MVP** |
| FA-103 | Como **administrador**, quiero anotar por qué oculto una inmersión para recordarlo al revisarla. | E7 | **Fuera de alcance MVP** |
| FA-104 | Como **administrador**, quiero ocultar varias inmersiones a la vez para moderar más rápido. | E7 | **Fuera de alcance MVP** |
| FA-105 | Como **administrador**, quiero eliminar varias inmersiones a la vez, como todas las de un usuario, para moderar más rápido. | E7 | **Fuera de alcance MVP** |
| FA-106 | Como **administrador**, quiero eliminar la cuenta de un usuario para borrar sus datos sin esperar a que se dé de baja. | E7 | **Fuera de alcance MVP** |
| FA-107 | Como **administrador**, quiero exportar el listado de usuarios para analizarlo fuera de la aplicación. | E7 | **Fuera de alcance MVP** |
| FA-108 | Como **administrador**, quiero bloquear a un usuario hasta una fecha para no tener que acordarme de desbloquearlo. | E7 | **Fuera de alcance MVP** |
| FA-109 | Como **administrador**, quiero anotar por qué bloqueo a un usuario para recordarlo al revisarlo. | E7 | **Fuera de alcance MVP** |
| FA-110 | Como **administrador**, quiero buscar y filtrar las inmersiones ocultas para encontrar una concreta. | E7 | **Fuera de alcance MVP** |
| FA-111 | Como **buceador**, quiero un botón para traducir el título o las notas de otro para entenderlos en mi idioma. | E8 | **Fuera de alcance MVP** |
| FA-112 | Como **responsable de producto**, quiero descartar de los totales las pruebas y los registros automáticos para que las cifras reflejen a usuarios reales. | E9 | **Fuera de alcance MVP** |
| FA-113 | Como **responsable de producto**, quiero ver los totales de inmersiones por país o gas para conocer mejor el uso. | E9 | **Fuera de alcance MVP** |
| FA-114 | Como **responsable de producto**, quiero saber qué inmersiones se comparten más para entender qué contenido se difunde. | E9 | **Fuera de alcance MVP** |
| FA-115 | Como **responsable de producto**, quiero saber qué inmersión compartida trajo cada registro para entender qué contenido atrae. | E9 | **Fuera de alcance MVP** |
| FA-116 | Como **responsable de producto**, quiero ver gráficas y comparativas de los totales para detectar tendencias de un vistazo. | E9 | **Fuera de alcance MVP** |
