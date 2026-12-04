# Spec Delta

## Purpose

Permite al administrador localizar usuarios, revisar y moderar sus inmersiones públicas, y bloquear o desbloquear a quien lo necesite.

## ADDED Requirements

### Requirement: Listado de usuarios
El administrador SHALL poder consultar el listado de todos los usuarios registrados, incluidos los bloqueados, los administradores (distinguidos) y él mismo, por orden alfabético del nombre de usuario y cargado por partes. Cada uno SHALL mostrar su nombre de usuario, nombre visible, email y si está bloqueado. MUST NOT mostrarse ni devolverse nunca una contraseña. Los dados de baja MUST NOT aparecer (RF-9, RF-53, RNF-7, HU-65 CA-1 a CA-3, CA-5, CA-7, CA-8, CA-11).

#### Scenario: Qué muestra
- **WHEN** el administrador abre el listado de usuarios
- **THEN** ve a cada usuario con su nombre de usuario, su nombre visible, su email y si está bloqueado, y los administradores marcados como tales

#### Scenario: Sin contraseñas
- **WHEN** se pide al servidor el listado o un usuario
- **THEN** la respuesta no contiene la contraseña ni su resumen

#### Scenario: Están todos
- **GIVEN** usuarios sin inmersiones públicas, bloqueados y administradores
- **WHEN** se consulta el listado
- **THEN** aparecen todos, por orden alfabético del nombre de usuario

#### Scenario: Muchos usuarios
- **GIVEN** 150 usuarios
- **WHEN** el administrador recorre el listado
- **THEN** se van cargando y puede llegar a todos

### Requirement: Buscar y filtrar usuarios
El administrador SHALL poder buscar por una parte del nombre de usuario, del nombre visible o del email, sin distinguir mayúsculas ni acentos, y ver solo los bloqueados. Sin coincidencias SHALL indicarse, y si falla la carga SHALL avisarse con «Reintentar». Con 360 px MUST NOT necesitar desplazamiento horizontal (RNF-1, RF-53, HU-65 CA-4, CA-6, CA-10, CA-12, CA-14).

#### Scenario: Buscar por email
- **GIVEN** un usuario con el email «Marta.Puig@example.com»
- **WHEN** se busca «marta.puig»
- **THEN** aparece

#### Scenario: Sin acentos
- **GIVEN** un usuario con el nombre visible «Martí»
- **WHEN** se busca «marti»
- **THEN** aparece

#### Scenario: Solo bloqueados
- **WHEN** el administrador pide ver solo los bloqueados
- **THEN** ve únicamente esos, también combinado con una búsqueda

#### Scenario: Sin resultados y fallo
- **WHEN** una búsqueda no coincide con nadie, y después el listado no se puede cargar
- **THEN** primero ve un mensaje que lo indica y después un aviso con «Reintentar»

#### Scenario: En el móvil
- **WHEN** se usa el listado con 360 px de ancho
- **THEN** se ve sin desplazarse en horizontal

### Requirement: Inmersiones públicas de un usuario desde la administración
Al abrir un usuario, el administrador SHALL ver sus datos y sus inmersiones públicas, también si está bloqueado, con las ocultas marcadas, y SHALL poder abrir cada ficha para moderarla, sin darle «me gusta» ni guardarla. MUST NOT ver ni deducir nada de sus privadas, tampoco cuántas tiene. Sin públicas SHALL indicarse sin revelar si tiene privadas (RF-52, RF-53, RF-54, HU-65 CA-9, CA-15 a CA-17, HU-64 CA-8, CA-9).

#### Scenario: Usuario bloqueado
- **GIVEN** un usuario bloqueado con tres inmersiones públicas, una oculta, y dos privadas
- **WHEN** el administrador lo abre
- **THEN** ve las tres públicas, la oculta marcada, puede moderarlas, y no ve nada de las privadas

#### Scenario: Solo moderar
- **WHEN** el administrador abre desde la administración la ficha de una inmersión de un usuario bloqueado
- **THEN** puede ocultarla o eliminarla, pero no darle «me gusta» ni guardarla como favorita

#### Scenario: Sin inmersiones públicas
- **GIVEN** un usuario que solo tiene inmersiones privadas
- **WHEN** el administrador lo abre
- **THEN** ve un mensaje que indica que no tiene inmersiones públicas, sin saber si tiene privadas

### Requirement: Bloquear a un usuario
El administrador SHALL poder bloquear a un usuario tras confirmarlo en un diálogo que indique a quién y que cerrará su sesión, le impedirá entrar y dejará de mostrar sus inmersiones. MUST NOT poder bloquearse a sí mismo ni a otro administrador. Bloquear MUST NOT borrar nada ni avisar al usuario. Si ya estaba bloqueado, SHALL seguir así sin error (RF-53, RF-54, HU-66 CA-1, CA-8 a CA-13, CA-16).

#### Scenario: Confirmación y resultado
- **WHEN** el administrador pulsa «Bloquear» en un usuario y lo confirma
- **THEN** el diálogo indicaba su nombre y los efectos, el usuario aparece como bloqueado con la opción de desbloquearlo, y no recibe ningún aviso

#### Scenario: Cancela
- **WHEN** el administrador cancela la confirmación
- **THEN** el usuario no queda bloqueado

#### Scenario: No a sí mismo ni a otro administrador
- **WHEN** el administrador se ve a sí mismo o a otro administrador en el listado, o envía al servidor la petición de bloquearlos
- **THEN** no tiene la opción de bloquear y la petición se rechaza

#### Scenario: No se borra nada
- **WHEN** se completa el bloqueo
- **THEN** la cuenta, las inmersiones, las fotos, los «me gusta» y las favoritas del usuario se conservan

#### Scenario: Ya bloqueado
- **GIVEN** un usuario que otro administrador acaba de bloquear
- **WHEN** el administrador confirma el bloqueo
- **THEN** sigue bloqueado y no se produce ningún error

### Requirement: Efectos del bloqueo para los demás
Mientras un usuario está bloqueado, sus inmersiones públicas MUST NOT verse por los demás, salvo el administrador desde la administración, en el feed, la búsqueda, el mapa, las favoritas, la lista de países ni por enlace, ni sus fotos. Él MUST NOT aparecer en la búsqueda de usuarios y su página SHALL indicar que no está disponible. Sus «me gusta» SHALL seguir contando (RF-34, RF-47, RF-54, HU-66 CA-5 a CA-7, HU-38 CA-5, HU-42 CA-8, HU-43 CA-7, HU-44 CA-2, HU-52 CA-4, HU-59 CA-4, HU-36 CA-8).

#### Scenario: Sus inmersiones dejan de verse
- **GIVEN** un usuario bloqueado con inmersiones públicas, una de ellas guardada como favorita por otro
- **WHEN** ese otro usa el feed, el mapa y sus favoritas, o abre un enlace compartido de ella
- **THEN** no las ve y el enlace muestra «inmersión no disponible»

#### Scenario: No aparece en la búsqueda
- **WHEN** otro buceador busca al usuario bloqueado o abre su página
- **THEN** no aparece en los resultados y su página indica que el usuario no está disponible

#### Scenario: Sus «me gusta» siguen
- **GIVEN** un usuario bloqueado que había dado «me gusta» a una inmersión con 4
- **WHEN** se abre esa ficha
- **THEN** sigue mostrando 4

### Requirement: Desbloquear a un usuario
El administrador SHALL poder desbloquear a un usuario sin confirmación. El usuario SHALL poder volver a entrar con los mismos datos, y sus inmersiones públicas no ocultas SHALL volver a verse con sus «me gusta», favoritas y enlaces, y él a aparecer en la búsqueda. Sus ocultas SHALL seguir ocultas y sus privadas, privadas. MUST NOT avisarse al usuario. Si ya estaba desbloqueado, SHALL seguir así sin error (RF-8, RF-42, RF-53, RF-54, HU-67 CA-1 a CA-11, CA-13, HU-11 CA-5, HU-52 CA-7, HU-59 CA-11).

#### Scenario: Desbloquear
- **WHEN** el administrador pulsa «Desbloquear»
- **THEN** se desbloquea sin confirmación, deja de aparecer como bloqueado y sale de la vista de solo bloqueados

#### Scenario: Todo vuelve, salvo lo oculto
- **GIVEN** un usuario desbloqueado con una inmersión pública guardada como favorita por otro, una oculta y una privada
- **WHEN** otro buceador usa la aplicación y lo busca
- **THEN** ve la pública con sus «me gusta» y en sus favoritas, su enlace funciona, el usuario aparece en la búsqueda, y no ve la oculta ni la privada

#### Scenario: Vuelve a entrar
- **GIVEN** un usuario cuya sesión se cerró al bloquearlo
- **WHEN** se le desbloquea e inicia sesión con los mismos datos
- **THEN** entra con normalidad

### Requirement: Cambios mientras tanto y fallos en el bloqueo
Si la cuenta se ha borrado mientras el administrador la tenía en pantalla, bloquear o desbloquear SHALL indicar que la cuenta ya no existe y quitarla del listado. Si falla la conexión, SHALL avisarse y el estado del usuario MUST NOT cambiar (HU-66 CA-14, CA-15, HU-67 CA-12, CA-14).

#### Scenario: Se ha dado de baja
- **GIVEN** un usuario que se ha dado de baja y sigue en la pantalla del administrador
- **WHEN** el administrador pulsa «Bloquear» o «Desbloquear»
- **THEN** ve que la cuenta ya no existe y desaparece del listado

#### Scenario: Fallo de conexión
- **GIVEN** un administrador sin conexión
- **WHEN** confirma un bloqueo o pulsa desbloquear
- **THEN** se le avisa y el usuario sigue como estaba
