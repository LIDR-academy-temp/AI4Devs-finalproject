# Alcance del MVP — ScubaLog

| Campo | Valor |
|---|---|
| Producto | ScubaLog |
| Fecha | 2026-12-02 |
| Estado | Consensuado (actualizado tras la revisión adversarial del PRD) |
| Documento relacionado | [`scubalog-mvp.md`](./scubalog-mvp.md) |

Este documento recoge el alcance acordado del MVP y sirve de base para el PRD. Se queda a nivel de producto: no define stack ni arquitectura.

---

## 1. Problema

Los buceadores no tienen un lugar sencillo y centralizado donde **guardar el historial de sus inmersiones**, **revisarlas cuando quieran** y **verlas en un mapa**. Tampoco tienen una forma fácil de **compartirlas** ni de **descubrir dónde han buceado otros** cuando preparan sus próximas inmersiones o viajes.

## 2. Usuarios

| Rol | Qué puede hacer |
|---|---|
| **Buceador** (usuario registrado) | Registra sus inmersiones y decide en cada una si es pública o privada. Explora las inmersiones públicas de otros, les da "me gusta", las guarda como favoritas y comparte sus inmersiones públicas. |
| **Administrador** | Oculta, vuelve a mostrar o elimina inmersiones **públicas**; no puede ver las privadas de otros. Consulta usuarios y los bloquea o desbloquea. El rol lo asigna el equipo fuera de la aplicación. Además puede usar la aplicación como cualquier buceador. |
| **Visitante** (no registrado) | Se registra o inicia sesión. Solo puede ver la **vista previa pública** (título, primera imagen y país) de una inmersión que le han compartido. |

**Buceador objetivo del MVP:** quien quiere registrar sus inmersiones a partir de ahora. Sin importar logs, un historial largo tendría que introducirse a mano.

## 3. Propuesta de valor

- **Para el buceador:** su diario de inmersiones siempre a mano en el móvil, con fotos, vídeo y ubicación en el mapa, y con control sobre qué es público y qué es privado.
- **Para descubrir destinos:** un feed, una búsqueda por usuario y un mapa con inmersiones reales de otros buceadores, filtrables por país, que sirven como inspiración para el próximo viaje.
- **Para compartir:** la inmersión se envía por WhatsApp o Facebook con título, foto y país. Para ver la ficha completa hay que registrarse, lo que puede atraer nuevos usuarios.

## 4. Alcance (incluido en el MVP)

### 4.1 Cuenta y acceso
- Registro e inicio de sesión con **email y contraseña** o con **Google**. Un email corresponde a una sola cuenta, aunque se entre con los dos métodos. La primera vez que se entra con Google en una cuenta creada con contraseña, esa contraseña se anula y se cierran las demás sesiones.
- **Nombre de usuario único**, que no se puede cambiar, y nombre visible, que sí.
- La sesión caduca tras 2 horas de inactividad.
- Recuperar la contraseña por email, o crearla si el registro fue con Google. El correo se envía en inglés.
- Darse de baja y borrar los datos (RGPD), también siendo administrador, aunque sea el único.
- Todo el contenido requiere sesión, salvo la vista previa pública de una inmersión compartida.

### 4.2 Registro de inmersiones
El buceador puede crear, ver, editar y eliminar sus propias inmersiones.

| Campo | Obligatorio | Notas |
|---|---|---|
| Título | Sí | Se usa para buscar en el feed. |
| Ubicación | Sí | Se busca un lugar por nombre y se ajusta el punto en el mapa. |
| País | Automático | El del punto. Si está en el mar, el de la costa más cercana. Los territorios alejados, como Bonaire, con su propio nombre. |
| Fecha | Sí | No puede ser futura ni anterior a 1900. |
| Hora | No | |
| Duración | Sí | En minutos. Máximo 1.440. |
| Profundidad máxima | Sí | En metros. Máximo 350. |
| Tipo de gas | Sí | Aire, Nitrox o Trimix. Los porcentajes (oxígeno en Nitrox; oxígeno y helio en Trimix) son opcionales. En Nitrox, el oxígeno va de 22 a 100. |
| Visibilidad | Sí | **Pública por defecto**. Se puede cambiar a privada. Al volver a pública recupera "me gusta", favoritas y enlaces. |
| Centro de buceo | No | |
| Compañero de buceo | No | |
| Notas | No | Texto libre. |
| Imágenes | No | Máximo 5, de hasta 5 MB cada una. Se aceptan las fotos tal como salen del móvil, incluido HEIC (formatos JPEG, PNG y HEIC). Van en el orden en que se añaden y la primera es la de la vista previa. Si una falla, se guarda la inmersión con las demás. Se ocultan a los demás sus datos incrustados (ubicación y aparato). |
| Vídeo | No | Enlace de YouTube o Vimeo, que se reproduce dentro de la ficha. El reproductor no se carga hasta que se pulsa. |

### 4.3 Mis inmersiones
- Listado de las inmersiones propias. Cada una indica si es pública, privada u oculta por moderación (y las dos cosas si está oculta y es privada).
- Mapa con todas las inmersiones propias.
- Ficha detallada con datos, país, imágenes, reproductor de vídeo y número de "me gusta", sin indicar quién los ha dado.

### 4.4 Descubrir inmersiones de otros
Solo se muestran inmersiones **públicas de otros usuarios**.
- **Feed:** es la pantalla de entrada. Ordenado por fecha de la inmersión, de la más reciente a la más antigua. Se puede filtrar por **país** (solo los que tienen inmersiones visibles) y por **texto del título**.
- **Búsqueda por usuario:** por nombre de usuario o nombre visible. Incluye a quien no tiene inmersiones públicas y excluye a los bloqueados.
- **Mapa:** con las inmersiones públicas de otros, con los mismos filtros que el feed.

### 4.5 Interacción social
- Dar o quitar **"me gusta"** a inmersiones de otros.
- Guardar inmersiones de otros como **favoritas** y consultar el listado, con la guardada más recientemente primero. Son privadas. Una inmersión que vuelve a estar disponible reaparece en ellas.

### 4.6 Compartir
- Se comparte en **WhatsApp** y **Facebook**. **Solo se comparten las inmersiones propias** que sean públicas y no estén ocultas.
- El enlace muestra una **vista previa pública** con el título, la primera imagen (o una genérica si no tiene) y el país, sin indicar el autor. Para ver la ficha completa hay que registrarse o iniciar sesión.

### 4.7 Administración
- Ocultar, volver a mostrar o eliminar inmersiones públicas. Eliminar y bloquear piden confirmación. El autor ve su inmersión marcada como "oculta por moderación". Sigue oculta aunque la edite o cambie su visibilidad.
- Consultar un listado de las inmersiones ocultas y abrir su ficha para revisarlas.
- Consultar usuarios (nombre de usuario, nombre visible, email y estado), ver sus inmersiones públicas y bloquearlos o desbloquearlos. Un administrador no puede bloquearse ni bloquear a otro. Mientras un usuario está bloqueado, sus inmersiones públicas no se muestran. Al bloquearlo se cierra su sesión. Sus "me gusta" siguen contando.

### 4.8 Requisitos generales
- **Mobile first y responsive.** Funciona en Chrome, Safari, Firefox y Edge.
- **Idiomas:** español e inglés. El idioma inicial se elige según el navegador y se puede cambiar, también sin sesión. El de la cuenta se mantiene en todos los dispositivos.
- **Accesibilidad:** WCAG 2.1 AA.
- **Privacidad:** una inmersión privada solo la ve su autor; ni siquiera el administrador.
- **Mapas:** un mapa abierto basado en OpenStreetMap, también para buscar lugares.
- **Medición:** se cuentan los registros, las inmersiones creadas, las veces que se pulsa "compartir" y los registros iniciados y completados desde una vista previa. Los totales son semanales, no contienen datos personales y no bajan al darse de baja o eliminar.

## 5. NO-alcance (fuera del MVP)

- Importar o subir logs de ordenadores de buceo.
- Subir archivos de vídeo, o enlazar vídeos de plataformas distintas a YouTube y Vimeo.
- Compartir en Instagram.
- Seguir a otros usuarios.
- Comentarios en las inmersiones.
- Denunciar inmersiones o usuarios.
- Notificaciones de cualquier tipo.
- Que el administrador vea o modere las inmersiones privadas de otros usuarios.
- Dar "me gusta" o guardar como favoritas las propias inmersiones.
- Campos de temperatura del agua y visibilidad.
- Unidades imperiales (pies).
- Zonas por debajo del país.
- Ver la ficha completa sin estar registrado.
- Compartir inmersiones privadas.
- Idiomas distintos al español y al inglés.
- Aplicaciones móviles nativas.
- Cambiar el nombre de usuario.
- Dar o quitar el rol de administrador desde la aplicación.
- Verificar el email al registrarse.
- Que un usuario bloqueado se dé de baja desde la aplicación.
- Reservar nombres de usuario.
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
- Reordenar las imágenes o elegir cuál se usa en la vista previa.
- Duplicar una inmersión para crear otra a partir de sus datos.
- Registrar inmersiones sin conexión.
- Validar los datos de la inmersión mientras se escriben, antes de guardar.
- Avisar de valores poco habituales pero posibles, sin impedir guardar.
- Usar la ubicación actual del dispositivo para situar el punto.
- Escribir a mano las coordenadas de una inmersión.
- Recordar los lugares usados antes para elegirlos sin buscar.
- Corregir a mano el país asignado a una inmersión.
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

---

**Éxito del MVP:** que los flujos principales los complete de principio a fin un buceador real sin ayuda. El detalle está en el §9 del PRD.
