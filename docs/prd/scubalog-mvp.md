# PRD — ScubaLog MVP

| Campo | Valor |
|---|---|
| Producto | ScubaLog |
| Versión | 1.77 |
| Fecha | 2026-12-28 |
| Autor | Oriol Grau Muñoz |
| Estado | Supuestos validados |
| Base | [`alcance-mvp.md`](./alcance-mvp.md) |

> Documento de producto. No incluye diseño técnico (modelo de datos, endpoints, arquitectura ni diagramas).

---

## 1. Problema y contexto

### 1.1 Problema
Los buceadores no tienen un lugar sencillo y centralizado donde:
- **guardar el historial de sus inmersiones** y revisarlo cuando quieran;
- **ver en un mapa** dónde han buceado;
- **compartir** una inmersión con otras personas;
- **descubrir dónde han buceado otros** cuando preparan sus próximas inmersiones o viajes.

### 1.2 Contexto
- ScubaLog es una aplicación web **mobile first**. El buceador suele registrar la inmersión desde el móvil, poco después de hacerla.
- La parte social del MVP es deliberadamente ligera: "me gusta", favoritos y compartir en WhatsApp y Facebook. No incluye seguir usuarios, comentarios ni denuncias.
- El MVP sirve para comprobar que los flujos principales funcionan de principio a fin con buceadores reales (ver §9).
- El producto se construye en **dos fases**. El **MVP** (primera versión) se centra en registrar, consultar, descubrir y compartir inmersiones. La **fase 2** añade lo que se ha aplazado para ganar tiempo (§4.3). Los requisitos de la fase 2 se marcan con *(Fase 2)*.

---

## 2. Usuarios y jobs-to-be-done

### 2.1 Usuarios

| Rol | Descripción |
|---|---|
| **Buceador** | Usuario registrado. Registra sus inmersiones, decide en cada una si es pública o privada, explora las inmersiones públicas de otros, les da "me gusta", las guarda como favoritas y comparte las suyas públicas. |
| **Administrador** *(Fase 2)* | Modera el contenido público: oculta, vuelve a mostrar o elimina inmersiones públicas. Gestiona usuarios: los consulta y los bloquea o desbloquea. **No puede ver las inmersiones privadas de otros.** Además, puede usar la aplicación como cualquier buceador. |
| **Visitante** | Persona sin sesión iniciada. Solo puede registrarse, iniciar sesión y ver la **vista previa pública** de una inmersión que le han compartido. |

**Buceador objetivo del MVP:** quien quiere registrar sus inmersiones **a partir de ahora**. Como importar logs está fuera del MVP, un buceador con un historial largo tendría que introducirlo a mano. El MVP no está pensado para ese caso.

### 2.2 Jobs-to-be-done

| ID | Rol | Cuando… | quiero… | para… |
|---|---|---|---|---|
| JTBD-1 | Buceador | acabo de hacer una inmersión | registrarla rápido desde el móvil con sus datos, fotos y vídeo | no perder el recuerdo ni los datos de la inmersión. |
| JTBD-2 | Buceador | quiero recordar o consultar mi historial | ver mis inmersiones en un listado y en un mapa | saber dónde he buceado y en qué condiciones. |
| JTBD-3 | Buceador | registro una inmersión que no quiero mostrar | marcarla como privada | controlar qué ven los demás. |
| JTBD-4 | Buceador | estoy planificando un viaje o una inmersión | explorar inmersiones públicas de otros por país, por título, por usuario y en el mapa | inspirarme y elegir destino. |
| JTBD-5 *(Fase 2)* | Buceador | encuentro una inmersión de otro que me interesa | guardarla como favorita y darle "me gusta" | recuperarla más tarde y valorarla. |
| JTBD-6 | Buceador | quiero enseñar una inmersión mía a mis amigos | compartirla por WhatsApp o Facebook | que la vean sin esfuerzo. |
| JTBD-7 *(Fase 2)* | Administrador | detecto contenido público o usuarios inapropiados | ocultar o eliminar inmersiones y bloquear usuarios | mantener la plataforma limpia. |

---

## 3. Propuesta de valor

- **Diario de inmersiones en el bolsillo.** El buceador tiene su historial siempre a mano en el móvil, con fotos, vídeo y ubicación en el mapa, y decide en cada inmersión si es pública o privada.
- **Descubrir destinos con inmersiones reales.** Un feed, una búsqueda por usuario y un mapa con inmersiones de otros buceadores, filtrables por país, que sirven como inspiración para el próximo viaje.
- **Compartir sin fricción.** Una inmersión se envía por WhatsApp o Facebook con su título, una foto y el país. Como para ver la ficha completa hay que registrarse, compartir también sirve para atraer nuevos usuarios.

---

## 4. Alcance / Fuera de alcance

### 4.1 Alcance (incluido en el MVP)
- **Cuenta:**
  - Registro e inicio de sesión con email y contraseña. Un email corresponde a una sola cuenta.
  - Nombre de usuario único y nombre visible.
  - Borrar la cuenta y sus datos a petición del usuario: lo hace el equipo, sin pantalla en la aplicación.
- **Inmersiones:** crear, ver, editar y eliminar las propias.
  - Obligatorios: título, ubicación, país, fecha, duración, profundidad máxima, tipo de gas y visibilidad.
  - Opcionales: hora, centro de buceo, compañero de buceo, notas e imágenes JPEG o PNG.
- **Ubicación:** se busca un lugar por nombre o se marca el punto directamente en el mapa, y se ajusta. Se propone el país del lugar; si no se conoce, el buceador lo elige, y siempre lo puede corregir.
- **Visibilidad:** pública por defecto. El buceador la puede cambiar a privada. Una privada solo la ve su autor.
- **Mis inmersiones:** listado, mapa y ficha detallada.
- **Descubrir inmersiones públicas de otros:**
  - Feed ordenado por fecha de la inmersión, con filtro por país.
  - Mapa, con el mismo filtro.
  - Ficha de una inmersión de otro.
- **Compartir:** las inmersiones públicas propias en WhatsApp y Facebook, con una vista previa pública.
- **Idiomas y experiencia:** interfaz en español e inglés con la infraestructura de idiomas existente, mobile first y responsive.

### 4.2 Fuera de alcance (no incluido en el MVP)
- Importar o subir logs de ordenadores de buceo.
- Subir archivos de vídeo, o enlazar vídeos de plataformas distintas a YouTube y Vimeo.
- Compartir en **Instagram**.
- Seguir a otros usuarios.
- Comentarios en las inmersiones.
- Denunciar inmersiones o usuarios.
- Notificaciones de cualquier tipo, incluido avisar al autor de una acción de moderación.
- Que el administrador vea o modere las inmersiones privadas de otros usuarios.
- Dar "me gusta" o guardar como favoritas las propias inmersiones.
- Campos de temperatura del agua y visibilidad.
- Unidades imperiales (pies). Solo hay metros y minutos.
- Zonas por debajo del país (regiones, provincias, puntos de inmersión).
- Ver la ficha completa de una inmersión sin estar registrado.
- Compartir inmersiones privadas.
- Idiomas distintos al español y al inglés.
- Aplicaciones móviles nativas. El MVP es solo una aplicación web.
- Cambiar el nombre de usuario.
- Dar o quitar el rol de administrador desde la aplicación.
- Verificar el email al registrarse.
- Que un usuario bloqueado se dé de baja desde la aplicación.
- Reservar nombres de usuario, como `admin` o `scubalog`.
- Comprobar si un nombre de usuario está libre mientras se escribe.
- Pedir que se vuelva a aceptar la información sobre los datos cuando cambie.
- Cerrar la sesión en todos los dispositivos a la vez.
- Elegir el idioma del correo de recuperación de contraseña según el usuario.
- Confirmar el cambio de contraseña y llevar después a iniciar sesión.
- Limitar las peticiones repetidas de recuperación de contraseña.
- Avisar por correo de que la contraseña ha cambiado.
- Mostrar al usuario bloqueado el motivo del bloqueo.
- Dar un plazo para arrepentirse de la baja y recuperar la cuenta.
- Descargar los propios datos antes de darse de baja.
- Limitar cuántas veces se puede cambiar el nombre visible.
- Recuperar lo escrito sin guardar cuando la sesión caduca.
- Avisar antes de que la sesión caduque.
- Reordenar las imágenes de una inmersión o elegir cuál se usa en la vista previa.
- Duplicar una inmersión para crear otra a partir de sus datos.
- Registrar inmersiones sin conexión.
- Validar los datos de la inmersión mientras se escriben, antes de guardar.
- Avisar de valores poco habituales pero posibles, sin impedir guardar.
- Usar la ubicación actual del dispositivo para situar el punto.
- Escribir a mano las coordenadas de una inmersión.
- Recordar los lugares usados antes para elegirlos sin buscar.
- Registrar varios gases o botellas en una inmersión, o gases distintos de Aire, Nitrox y Trimix.
- Registrar los datos de la botella, como su capacidad y las presiones inicial y final.
- Calcular datos a partir de la mezcla, como la profundidad máxima operativa.
- Ocultar a los demás las notas o el compañero de una inmersión pública.
- Sugerir centros de buceo o compañeros ya usados al escribir.
- Recortar, girar o retocar las imágenes, o ponerles un pie de foto.
- Reducir automáticamente las imágenes de más de 5 MB en lugar de rechazarlas.
- Detectar que se añade dos veces la misma imagen.
- Ver el vídeo en el formulario antes de guardar la inmersión.
- Elegir en el perfil la visibilidad por defecto de las inmersiones nuevas.
- Publicar una inmersión ocultando el punto exacto y mostrando solo el país.
- Ver el historial de cambios de una inmersión o deshacer una edición guardada.
- Cambiar la visibilidad desde la ficha o el listado sin abrir la edición.
- Cambiar la visibilidad de varias inmersiones a la vez.
- Recuperar durante un tiempo las inmersiones eliminadas (papelera).
- Eliminar varias inmersiones a la vez.
- Que el compañero de buceo edite una inmersión o comparta su autoría.
- Filtrar o buscar dentro de las inmersiones propias.
- Ver quién ha dado "me gusta" a una inmersión.
- Ordenar las inmersiones propias por otro criterio que no sea la fecha.
- Ver un resumen del historial, como el total de inmersiones, de minutos o la profundidad máxima.
- Pasar a la inmersión anterior o siguiente desde la ficha.
- Exportar o imprimir la ficha de una inmersión.
- Hacer zoom dentro de una imagen ampliada.
- Descargar las imágenes de una inmersión desde la aplicación.
- Empezar el vídeo en el momento que indique el enlace.
- Actualizar el número de "me gusta" en directo mientras la ficha está abierta.
- Pedir desde la aplicación que se revise la ocultación de una inmersión.
- Ver o dar "me gusta" desde el feed sin abrir la ficha.
- Avisar de inmersiones nuevas mientras se está en el feed.
- Escribir para encontrar un país dentro de la lista del filtro.
- Ver cuántas inmersiones hay en cada país de la lista.
- Buscar en el título varias palabras en cualquier orden.
- Tolerar errores de escritura al buscar por título.
- Guardar combinaciones de filtros para reutilizarlas.
- Fotos de perfil de usuario.
- Ver en un mapa solo las inmersiones de un usuario concreto.
- Filtrar la lista de inmersiones de un usuario.
- Buscar un lugar por su nombre en el mapa público.
- Abrir el punto de una inmersión en Google Maps para saber cómo llegar.
- Compartir inmersiones de otros usuarios.
- Filtrar las favoritas por país o título.
- Consultar un listado de las inmersiones a las que se ha dado "me gusta".
- Dar "me gusta" con un doble toque en una imagen.
- Organizar las favoritas en listas.
- Añadir una nota personal a una favorita.
- Quitar varias favoritas o vaciar la lista de una vez.
- Ver las favoritas en un mapa.
- Ordenar las favoritas por otro criterio, como la fecha de la inmersión o el país.
- Copiar el enlace de una inmersión o compartirlo con otras aplicaciones.
- Compartir una inmersión desde el listado de las propias, sin abrir la ficha.
- Ofrecer compartir justo después de guardar una inmersión pública.
- Hacer pública y compartir una inmersión en un solo paso.
- Elegir el encuadre o una imagen distinta de la primera para la vista previa.
- Llegar a la ficha compartida después de recuperar la contraseña.
- Que un administrador se bloquee a sí mismo o bloquee a otro administrador.
- Llevar un registro de las acciones de administración, con quién hizo cada una y cuándo.
- Pedir a los administradores medidas de seguridad adicionales, como un segundo factor al entrar.
- Anotar el motivo al ocultar una inmersión.
- Ocultar varias inmersiones a la vez.
- Eliminar varias inmersiones a la vez.
- Que el administrador elimine la cuenta de un usuario.
- Exportar el listado de usuarios.
- Bloquear a un usuario de forma temporal, con fecha de fin.
- Anotar el motivo al bloquear a un usuario.
- Buscar o filtrar en el listado de inmersiones ocultas.
- Traducir a petición del lector un título o unas notas.
- Descartar de los totales los registros de prueba o automáticos.
- Desglosar los totales de inmersiones por país, tipo de gas u otro dato.
- Saber qué inmersiones se comparten más.
- Saber qué inmersión compartida trajo cada registro.
- Ofrecer gráficas, acumulados o comparativas entre semanas de los totales.

### 4.3 Fase 2 (después del MVP)
Se aplaza para ganar tiempo, sin descartarlo. Sus requisitos se mantienen en este documento, marcados con *(Fase 2)*.
- **Cuenta:** registro e inicio de sesión con Google, recuperar o crear la contraseña, cambiar el nombre visible y darse de baja desde la aplicación.
- **Inmersiones:** fotos HEIC del iPhone y enlace de vídeo de YouTube o Vimeo.
- **País preciso:** calcular el país del punto también mar adentro, con la costa más cercana y los territorios alejados por separado (RF-14).
- **Descubrir:** filtro por texto del título, búsqueda de usuarios y página con las inmersiones públicas de un usuario.
- **Interacción:** "me gusta" y favoritas.
- **Administración:** moderar inmersiones públicas, consultar las ocultas y bloquear o desbloquear usuarios.
- **Idiomas:** guardar el idioma en la cuenta y cambiarlo con sesión iniciada.
- **Medición:** contar los eventos clave y consultar sus totales semanales.

---

## 5. Épicas del MVP

| ID | Épica | Objetivo | JTBD | Requisitos | Fase |
|---|---|---|---|---|---|
| **E1** | Cuenta y acceso | Que el usuario pueda registrarse, iniciar y cerrar sesión, recuperar su contraseña y darse de baja, y que el contenido quede protegido. | — | RF-1 a RF-9, RF-61 | MVP: email y sesión. Fase 2: Google, recuperación, nombre visible y baja desde la aplicación |
| **E2** | Registro de inmersiones | Que el buceador pueda crear, editar y eliminar inmersiones con sus datos, ubicación, imágenes y vídeo. | JTBD-1, JTBD-3 | RF-10 a RF-22, RF-64 | MVP, salvo HEIC, vídeo y país preciso (fase 2) |
| **E3** | Mis inmersiones | Que el buceador consulte su historial en listado, en mapa y en ficha detallada. | JTBD-2 | RF-23 a RF-28 | MVP, salvo vídeo, «me gusta» y «oculta» (fase 2) |
| **E4** | Descubrir inmersiones | Que el buceador explore inmersiones públicas de otros con el feed, la búsqueda por usuario y el mapa. | JTBD-4 | RF-29 a RF-36 | MVP, salvo título y usuarios (fase 2) |
| **E5** | Interacción social | Que el buceador pueda dar "me gusta" y guardar favoritas. | JTBD-5 | RF-37 a RF-42 | Fase 2 |
| **E6** | Compartir | Que el buceador comparta sus inmersiones públicas en WhatsApp y Facebook. | JTBD-6 | RF-43 a RF-47 | MVP |
| **E7** | Administración | Que el administrador modere el contenido público y gestione usuarios. | JTBD-7 | RF-48 a RF-54, RF-62, RF-63 | Fase 2 |
| **E8** | Idiomas | Que la interfaz esté disponible en español e inglés. | — | RF-55 a RF-58 | MVP, salvo el idioma de la cuenta (fase 2) |
| **E9** | Medición | Que se puedan contar los eventos clave del MVP para evaluarlo. | — | RF-59 a RF-60 | Fase 2 |

---

## 6. Requisitos funcionales

Cada requisito describe *qué* debe hacer el sistema y se redacta de forma que se pueda verificar.

### E1 — Cuenta y acceso
- **RF-1** El visitante puede registrarse con email y contraseña.
- **RF-2** *(Fase 2)* El visitante puede registrarse e iniciar sesión con su cuenta de Google.
- **RF-3** *(Fase 2)* Un email corresponde a una sola cuenta. Si un usuario registrado con email y contraseña entra con Google usando ese mismo email, accede a su cuenta existente, y al revés. La **primera vez** que se entra con Google en una cuenta creada con contraseña, **esa contraseña se anula** y se cierran las demás sesiones; el usuario puede crear otra por email (RF-6).
- **RF-4** Al registrarse, con cualquiera de los dos métodos, el usuario elige un **nombre de usuario único** y un **nombre visible**. El sistema rechaza un nombre de usuario que ya está en uso.
- **RF-5** El usuario registrado puede iniciar y cerrar sesión. La sesión **caduca tras 2 horas de inactividad**; mientras el usuario usa la aplicación, sigue abierta. Cuando caduca, hay que volver a iniciar sesión.
- **RF-6** *(Fase 2)* El usuario registrado con email puede **recuperar su contraseña** con un enlace que recibe en su email. Quien se registró con Google puede **crear una contraseña** de la misma forma. Ese correo se envía **en inglés**.
- **RF-7** Un visitante que intenta acceder a cualquier contenido es redirigido al inicio de sesión o al registro. La única excepción es la vista previa pública de una inmersión compartida (RF-46).
- **RF-8** *(Fase 2)* Un usuario **bloqueado** no puede iniciar sesión, y el sistema le muestra un mensaje que indica que su cuenta está bloqueada. Si tiene la sesión iniciada cuando se le bloquea, **su sesión se cierra**: en su siguiente acción ya no puede usar la aplicación y ve ese mismo mensaje.
- **RF-9** *(Fase 2)* El usuario puede **darse de baja** desde la aplicación. Al hacerlo se eliminan su cuenta, sus inmersiones, sus imágenes, sus "me gusta" y sus favoritas. El sistema pide confirmación antes. Un administrador también puede darse de baja, **aunque sea el único**. Un usuario bloqueado no puede hacerlo desde la aplicación.
- **RF-61** *(Fase 2)* El usuario puede **cambiar su nombre visible**. El **nombre de usuario** no se puede cambiar.
- **RF-65** En el MVP, el usuario puede pedir que se **borren su cuenta y todos sus datos** escribiendo a la dirección de contacto que se indica en la información sobre los datos. El equipo la borra sin dejar nada: cuenta, inmersiones, imágenes y enlaces compartidos.

### E2 — Registro de inmersiones
- **RF-10** El buceador puede crear una inmersión con estos campos obligatorios: **título, ubicación, país, fecha, duración, profundidad máxima, tipo de gas y visibilidad**.
- **RF-11** El sistema no permite guardar una inmersión si falta algún campo obligatorio, e indica qué campo falta.
- **RF-12** El buceador puede añadir estos campos opcionales: **hora, centro de buceo, compañero de buceo y notas**.
- **RF-13** Para indicar la ubicación, el buceador puede **buscar un lugar por su nombre** (por ejemplo, "Islas Medas"). El mapa se centra en ese lugar y el buceador ajusta el punto exacto. También puede marcar el punto directamente sin buscar.
- **RF-14** *(Fase 2)* El sistema asigna a cada inmersión el **país** de su punto. Si el punto está en el mar, le asigna el país de la **costa más cercana**. El buceador no elige el país, pero lo ve en la ficha. Los **territorios alejados** de su país, como Bonaire o la Polinesia Francesa, se muestran con su propio nombre; las regiones integradas, como Canarias, con el del país. La Antártida se muestra como "Antártida". La referencia para países y territorios es la lista internacional **ISO 3166-1**.
- **RF-64** Al marcar el punto o elegir un lugar buscado, el sistema **propone el país** de ese lugar según el servicio de mapas. Si no lo puede proponer, por ejemplo mar adentro, el buceador lo **elige de una lista**. El buceador siempre puede **corregirlo**. La lista de países y territorios es la de **ISO 3166-1**, y el país se muestra en la ficha.
- **RF-15** El tipo de gas se elige entre **Aire**, **Nitrox** y **Trimix**:
  - con Nitrox, el buceador puede indicar el **% de oxígeno** (opcional);
  - con Trimix, puede indicar el **% de oxígeno** y el **% de helio** (opcionales).
- **RF-16** El buceador puede adjuntar hasta **5 imágenes** por inmersión, de hasta **5 MB** cada una.
  - Los formatos admitidos son **JPEG y PNG**. *(Fase 2)* Se aceptan también las fotos en formato **HEIC del iPhone**, tal como salen del móvil.
  - El sistema rechaza la sexta imagen y cualquier imagen de más de 5 MB, e informa del motivo.
  - Las imágenes se muestran en el orden en que se añaden; la primera es la de la vista previa (RF-45).
  - Si una imagen no se puede subir al guardar, la inmersión se guarda con las demás y se indica cuál ha fallado.
  - Los demás no pueden obtener de una imagen los datos que lleva incrustados sobre dónde y con qué aparato se hizo.
- **RF-17** *(Fase 2)* El buceador puede añadir **un enlace de vídeo de YouTube o Vimeo**. El vídeo **se reproduce dentro de la ficha**. El reproductor de la plataforma **no se carga hasta que se pulsa**, y se avisa de que al hacerlo se conectará con ella. El sistema rechaza los enlaces de otras plataformas e informa del motivo.
- **RF-18** Una inmersión nueva es **pública por defecto**. El buceador puede cambiarla a **privada** al crearla o al editarla.
- **RF-19** El buceador puede **editar** cualquier campo de sus propias inmersiones, incluida la visibilidad.
- **RF-20** El buceador puede **eliminar** sus propias inmersiones. El sistema pide confirmación antes de eliminar.
- **RF-21** Un buceador no puede editar ni eliminar inmersiones de otros usuarios.
- **RF-22** La profundidad se indica en **metros** y la duración en **minutos**. Validaciones:
  - la fecha no puede ser futura ni anterior al **1 de enero de 1900**;
  - la duración y la profundidad deben ser mayores que 0;
  - la profundidad no puede pasar de **350 metros** ni la duración de **1.440 minutos**;
  - los porcentajes de gas, si se indican, están entre 1 y 100, y la suma de oxígeno y helio no pasa de 100. En **Nitrox**, el % de oxígeno está entre **22 y 100**.

### E3 — Mis inmersiones
- **RF-23** El buceador ve un **listado** de todas sus inmersiones, ordenado por fecha de la inmersión de la más reciente a la más antigua.
- **RF-24** Cada inmersión del listado indica si es **pública** o **privada**. *(Fase 2)* También si está **oculta por moderación**; si una inmersión oculta además es privada, indica las dos cosas.
- **RF-25** El buceador ve un **mapa** con un punto por cada una de sus inmersiones.
- **RF-26** Al pulsar una inmersión, en el listado o en el mapa, se abre su **ficha detallada**.
- **RF-27** La ficha muestra:
  - todos los datos rellenados y el país;
  - las imágenes;
  - *(Fase 2)* el reproductor del vídeo, si hay enlace;
  - *(Fase 2)* el número de "me gusta", sin indicar quién los ha dado.
- **RF-28** *(Fase 2)* Si el administrador oculta una inmersión, el autor la sigue viendo en su listado, en su mapa y en la ficha, marcada como **"oculta por moderación"**. El autor no recibe ninguna notificación.

### E4 — Descubrir inmersiones
- **RF-29** El buceador ve un **feed** solo con inmersiones **públicas de otros usuarios**. No aparecen sus propias inmersiones ni, en la fase 2, las ocultas por moderación ni las de usuarios bloqueados. El feed es la **pantalla que se ve al entrar** en la aplicación.
- **RF-30** El feed se ordena por **fecha de la inmersión**, de la más reciente a la más antigua.
- **RF-31** El buceador puede filtrar el feed por **país**, que elige de una lista. La lista solo incluye países con inmersiones visibles para él.
- **RF-32** *(Fase 2)* El buceador puede filtrar el feed por **texto del título**. El feed muestra las inmersiones cuyo título contiene el texto, sin distinguir mayúsculas de minúsculas. Tampoco distingue acentos.
- **RF-33** *(Fase 2)* Los filtros por país y por título se pueden combinar.
- **RF-34** *(Fase 2)* El buceador puede **buscar usuarios** por coincidencia parcial de su nombre de usuario o de su nombre visible.
  - Cada resultado muestra los dos nombres.
  - Al elegir un usuario se ve la lista de sus inmersiones **públicas**.
  - Aparecen también los usuarios sin inmersiones públicas. Los usuarios bloqueados no aparecen.
- **RF-35** El buceador ve un **mapa** con las inmersiones públicas de otros usuarios, con los mismos criterios que el feed, incluido el **filtro por país** (y, en la fase 2, el de título). Al pulsar un punto se abre la ficha de esa inmersión.
- **RF-36** Una inmersión **privada** nunca aparece en el feed, en la búsqueda por usuario ni en el mapa público. Tampoco se puede abrir su ficha desde la cuenta de otro usuario.

### E5 — Interacción social
- **RF-37** *(Fase 2)* El buceador puede dar y quitar **"me gusta"** a una inmersión pública de otro usuario. Cada usuario cuenta como máximo un "me gusta" por inmersión.
- **RF-38** *(Fase 2)* El contador de "me gusta" de la ficha se actualiza cuando el usuario da o quita su "me gusta".
- **RF-39** *(Fase 2)* El buceador puede **guardar** una inmersión pública de otro usuario como **favorita** y quitarla de favoritas. Las favoritas son **privadas**: nadie ve qué ha guardado otro ni cuántos han guardado una inmersión.
- **RF-40** *(Fase 2)* El buceador **no puede** dar "me gusta" ni guardar como favoritas sus propias inmersiones.
- **RF-41** *(Fase 2)* El buceador puede consultar el **listado de sus favoritas**, que muestra primero la guardada más recientemente.
- **RF-42** *(Fase 2)* Una inmersión favorita deja de mostrarse en las favoritas en cualquiera de estos casos:
  - pasa a privada;
  - se elimina;
  - se oculta por moderación;
  - su autor está bloqueado.

  Si una inmersión que pasó a privada **vuelve a ser pública**, recupera sus "me gusta", vuelve a mostrarse en las favoritas y sus enlaces compartidos funcionan de nuevo. Lo mismo ocurre si el administrador **vuelve a mostrar** una inmersión oculta o si **se desbloquea** a su autor.

### E6 — Compartir
- **RF-43** El buceador puede compartir **sus** inmersiones **públicas** en **WhatsApp** y **Facebook**. No puede compartir las de otros usuarios.
- **RF-44** Una inmersión **privada** u **oculta por moderación** no ofrece la opción de compartir.
- **RF-45** Cuando se publica un enlace compartido en WhatsApp o Facebook, el mensaje muestra una vista previa con el **título**, la **primera imagen** y el **país**, en el idioma que usa el autor al compartir. Si la inmersión no tiene imágenes, se muestra una **imagen genérica de ScubaLog**. El mensaje que se prepara en WhatsApp lleva el **título** y el **enlace**.
- **RF-46** Quien abre el enlace sin sesión iniciada ve una **vista previa pública** de la inmersión, con el título, la primera imagen (o la genérica) y el país, y una invitación a registrarse. **No indica quién es el autor.**
  - Para ver la ficha completa tiene que registrarse o iniciar sesión.
  - Después de hacerlo, llega directamente a la ficha de esa inmersión.
- **RF-47** Si al abrir el enlace la inmersión ya no está disponible, el sistema muestra un mensaje de "inmersión no disponible", tanto en la vista previa como en la ficha. Una inmersión no está disponible si:
  - es privada;
  - se ha eliminado;
  - *(Fase 2)* está oculta por moderación;
  - *(Fase 2)* su autor está bloqueado.

### E7 — Administración
- **RF-48** *(Fase 2)* Solo los usuarios con rol **administrador** pueden acceder a las funciones de administración. El administrador puede **además usar la aplicación como cualquier buceador**: registrar inmersiones, dar "me gusta" y guardar favoritas.
- **RF-49** *(Fase 2)* El administrador puede **ocultar** cualquier inmersión **pública**. A partir de ese momento ningún otro usuario la ve en el feed, en la búsqueda, en el mapa, en favoritas ni desde un enlace compartido. La inmersión **sigue oculta** aunque su autor la edite, la pase a privada o la vuelva a hacer pública; solo el administrador puede volver a mostrarla. El administrador puede abrir su ficha desde las pantallas de administración.
- **RF-50** *(Fase 2)* El administrador puede **volver a mostrar** una inmersión que había ocultado. Ni ocultar ni volver a mostrar piden confirmación.
- **RF-51** *(Fase 2)* El administrador puede **eliminar** cualquier inmersión **pública**. La eliminación es definitiva y **pide confirmación**.
- **RF-52** *(Fase 2)* El administrador **no puede ver ni moderar** las inmersiones **privadas de otros usuarios**.
- **RF-53** *(Fase 2)* El administrador puede **consultar el listado de usuarios**, con el nombre de usuario, el nombre visible, el email y si está bloqueado, y buscar en él por el nombre de usuario, el nombre visible o el email. Desde el listado puede ver las inmersiones **públicas** de cada usuario, también si está bloqueado, y moderarlas. Puede **bloquear**, previa confirmación, y **desbloquear**, sin ella. **No puede bloquearse a sí mismo ni bloquear a otro administrador.**
- **RF-54** *(Fase 2)* Mientras un usuario está bloqueado, sus inmersiones públicas no se muestran a los demás, salvo al administrador desde el listado de usuarios (RF-53). Cuando se le desbloquea, vuelven a mostrarse. Los "me gusta" que haya dado **siguen contando**.
- **RF-62** *(Fase 2)* El rol de administrador lo asigna el equipo **fuera de la aplicación**. Desde la aplicación no se puede dar ni quitar.
- **RF-63** *(Fase 2)* El administrador puede consultar un **listado de las inmersiones ocultas** y, desde él, abrir su ficha completa para revisarlas, volver a mostrarlas o eliminarlas. Mientras su autor tenga una de ellas como privada, no aparece en el listado.

### E8 — Idiomas
- **RF-55** Toda la interfaz está disponible en **español** e **inglés**. Los mapas y la búsqueda de lugares se muestran en el idioma elegido cuando el servicio de mapas lo ofrece.
- **RF-56** *(Fase 2)* El usuario puede cambiar el idioma desde la aplicación, y el cambio se mantiene en sus siguientes sesiones, **también en otros dispositivos**. El visitante puede cambiarlo en cualquier pantalla y se recuerda en ese navegador. Al registrarse, la cuenta toma el idioma que se está usando; al iniciar sesión, **manda el de la cuenta**.
- **RF-57** En la primera visita, el idioma se elige según el idioma del navegador. Si el navegador tiene varios idiomas, se usa el primero de su lista que sea español o inglés; si no hay ninguno, el inglés.
- **RF-58** El contenido que escriben los usuarios (títulos, notas) **no se traduce**.

### E9 — Medición
- **RF-59** *(Fase 2)* El sistema cuenta estos eventos:
  - registros completados, separados por método (email o Google);
  - inmersiones creadas, separadas en públicas y privadas;
  - veces que se pulsa "compartir", separadas por red social;
  - registros iniciados desde la vista previa de una inmersión compartida: cuando el visitante pulsa para registrarse, una vez por visita. Pulsar para iniciar sesión no cuenta;
  - registros completados que vienen de una vista previa.

  Cuentan también las acciones de los administradores.
- **RF-60** *(Fase 2)* Los totales por semana de estos eventos se pueden consultar para evaluar el MVP. No hace falta una pantalla para ello dentro de la aplicación. Las semanas van de **lunes a domingo, en horario UTC**. Los totales **se mantienen** aunque se den de baja cuentas o se eliminen inmersiones, y **no contienen datos personales**.

---

## 7. Requisitos no funcionales

| ID | Categoría | Requisito |
|---|---|---|
| RNF-1 | Usabilidad | La interfaz es **mobile first**: todas las funciones se pueden usar en pantallas a partir de **360 px** de ancho sin desplazarse en horizontal. |
| RNF-2 | Usabilidad | La interfaz es **responsive**. A 768 px (tablet) y a 1280 px (escritorio), todas las funciones se pueden usar sin desplazarse en horizontal y sin contenido cortado. |
| RNF-3 | Usabilidad | Un buceador real puede registrar una inmersión que solo tiene los campos obligatorios en menos de **2 minutos**, sin ayuda. Se mide durante las pruebas con usuarios de §9. |
| RNF-4 | Rendimiento | Con un móvil de gama media y conexión 4G, el feed muestra los primeros resultados en menos de **3 s**. |
| RNF-5 | Rendimiento | RNF-4 se sigue cumpliendo cuando hay **1.000 o más** inmersiones públicas. |
| RNF-6 | Privacidad | Una inmersión privada solo es accesible para su autor; tampoco el administrador puede verla. Se verifica intentando acceder a ella desde otra cuenta, desde una cuenta de administrador y desde un enlace directo. |
| RNF-7 | Seguridad | Todo el contenido requiere sesión iniciada, salvo la vista previa pública de RF-46. Nadie, tampoco el administrador, puede ver la contraseña de un usuario. |
| RNF-8 | Seguridad | En todas las pantallas, el navegador muestra la conexión como **segura**. |
| RNF-9 | Cumplimiento | La aplicación cumple el **RGPD**: informa del tratamiento de datos dentro del propio registro y permite borrar la cuenta y los datos: en el MVP a petición del usuario (RF-65) y en la fase 2 también desde la aplicación (RF-9). |
| RNF-10 | Accesibilidad | La interfaz cumple el nivel **WCAG 2.1 AA**. |
| RNF-11 | Compatibilidad | Funciona en las dos últimas versiones de **Chrome, Safari, Firefox y Edge**, en móvil y en escritorio. |
| RNF-12 | Idiomas | No hay textos de interfaz sin traducir en ninguno de los dos idiomas. En el MVP se cumple con la infraestructura de idiomas existente; la revisión completa de títulos y etiquetas accesibles en los dos idiomas es de la fase 2. |

---

## 8. Restricciones

| ID | Restricción |
|---|---|
| R-1 | El buceador ve sus inmersiones y explora destinos sobre un **mapa abierto basado en OpenStreetMap**, sin cuentas de pago, en lugar del Google Maps de la descripción del producto. |
| R-2 | La única cuenta externa con la que se puede entrar es **Google**, en la fase 2. En el MVP solo se entra con email y contraseña. |
| R-3 | El buceador **no puede subir vídeos**. Solo puede enlazar vídeos de **YouTube o Vimeo**. |
| R-4 | Como máximo **5 imágenes por inmersión**, de hasta **5 MB cada una**. |
| R-5 | Idiomas limitados a **español e inglés**. |
| R-6 | Unidades limitadas a **metros y minutos**. |
| R-7 | La zona de una inmersión es solo el **país**. |
| R-8 | Solo se comparte en **WhatsApp y Facebook**. |
| R-9 | El MVP forma parte de un proyecto académico, con un plazo y un equipo limitados. |

---

## 9. Métricas de éxito

Con los usuarios que tendrá un proyecto académico, los porcentajes de adopción no son significativos. Por eso **el éxito del MVP se mide por demostración**, y además se recogen métricas básicas que sirven solo de referencia.

### 9.1 Criterio de éxito: flujos demostrables
El MVP tiene éxito si **cada uno** de estos flujos lo completa de principio a fin un buceador real sin ayuda. Se prueba con al menos **5 buceadores reales**.

| ID | Flujo |
|---|---|
| C-1 | Registrarse con email, e iniciar y cerrar sesión. *(Fase 2: también con Google.)* |
| C-2 | Crear una inmersión buscando el lugar o marcando el punto en el mapa, con 1 imagen o más, y verla en el listado, en el mapa y en la ficha. *(Fase 2: también con un enlace de vídeo.)* |
| C-3 | Encontrar una inmersión de otro usuario con el feed filtrado por país y con el mapa. *(Fase 2: también filtrando por título y con la búsqueda por usuario.)* |
| C-4 | *(Fase 2)* Dar "me gusta" a una inmersión de otro, guardarla como favorita y encontrarla en favoritas. |
| C-5 | Compartir una inmersión pública propia por WhatsApp y por Facebook; que la vista previa muestre título, imagen y país, y que el destinatario llegue a la ficha tras registrarse. |
| C-6 | *(Fase 2)* Como administrador: ocultar una inmersión pública, comprobar que deja de verse y volver a mostrarla; bloquear a un usuario y comprobar que no puede entrar. |
| C-7 | *(Fase 2)* Cambiar el idioma entre español e inglés en todas las pantallas anteriores. |

### 9.2 Métricas básicas
Son métricas descriptivas, **sin objetivo**, porque la muestra es demasiado pequeña. Se obtienen con RF-59, en la fase 2.

| ID | Métrica |
|---|---|
| M-1 | Registros completados por semana, separados por método (email o Google). |
| M-2 | Inmersiones creadas por semana y % de ellas que son públicas. |
| M-3 | Veces que se pulsa "compartir" por semana, separadas por red. Mide la intención de compartir: no garantiza que la inmersión llegue a publicarse. |
| M-4 | Registros iniciados y completados desde la vista previa de una inmersión compartida. |

### 9.3 Calidad
| ID | Métrica | Objetivo |
|---|---|---|
| M-5 | Errores bloqueantes. Un error es **bloqueante** si impide completar alguno de los flujos C-1 a C-7 de la fase en curso. Se detectan recorriendo todos los flujos antes de la demo en los navegadores de RNF-11. | 0 |
