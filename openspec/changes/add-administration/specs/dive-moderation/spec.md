# Spec Delta

## Purpose

Permite al administrador retirar de la vista de los demás, o eliminar, inmersiones públicas inapropiadas, sin tocar nunca las privadas, y fija qué ve cada persona de una inmersión oculta.

## ADDED Requirements

### Requirement: Solo inmersiones públicas de otros
El administrador SHALL poder moderar cualquier inmersión pública de otro usuario. MUST NOT poder ver, listar ni moderar las privadas de otros por ninguna vía, tampoco su dirección directa ni sus fotos. En sus propias inmersiones MUST NOT ofrecérsele moderación: las gestiona como autor (RF-49, RF-51, RF-52, RNF-6, HU-61 CA-10, CA-11, HU-63 CA-10, HU-64 CA-1 a CA-5, CA-10).

#### Scenario: Privada de otro
- **WHEN** un administrador abre la dirección de una inmersión privada de otro o de una de sus fotos, o pide al servidor ocultarla o eliminarla
- **THEN** obtiene lo mismo que con una inmersión que no existe y no se realiza nada

#### Scenario: No aparecen
- **WHEN** un administrador recorre el feed, la búsqueda, el mapa, las inmersiones de un usuario desde la administración o el listado de ocultas
- **THEN** no aparece ninguna privada de otros

#### Scenario: Las propias
- **WHEN** un administrador abre la ficha de una inmersión suya, pública o privada
- **THEN** la ve como autor, con editar y eliminar, y sin acciones de moderación

### Requirement: Ocultar una inmersión
Desde la ficha de una inmersión pública de otro, el administrador SHALL poder ocultarla sin confirmación. Al terminar SHALL ver que se ha ocultado y cómo volver a mostrarla. Ocultar MUST NOT borrar nada ni avisar al autor. Si ya estaba oculta, SHALL seguir oculta sin error (RF-28, RF-49, RF-50, HU-61 CA-1, CA-6 a CA-9, CA-13, CA-14).

#### Scenario: Ocultar
- **GIVEN** un administrador en la ficha de una inmersión pública de otro
- **WHEN** pulsa «Ocultar»
- **THEN** se oculta sin pedir confirmación, el autor no recibe ningún aviso, y el administrador pasa a su ficha de moderación marcada como oculta, con «Volver a mostrar»

#### Scenario: Ya estaba oculta
- **GIVEN** una inmersión que otro administrador acaba de ocultar
- **WHEN** el administrador pulsa «Ocultar»
- **THEN** sigue oculta y no se produce ningún error

#### Scenario: No se pierde nada
- **GIVEN** una inmersión con «me gusta», guardada en favoritas y compartida
- **WHEN** se oculta y después se vuelve a mostrar
- **THEN** conserva sus «me gusta», vuelve a las favoritas en su posición y su enlace vuelve a funcionar

### Requirement: Una oculta desaparece para los demás
Una inmersión oculta MUST NOT verse por ningún otro usuario, salvo el administrador desde las pantallas de administración, en el feed, la búsqueda, la lista de un usuario, el mapa, las favoritas, la lista de países ni por su dirección o enlace compartido, ni sus fotos. Quien lo intente SHALL obtener lo mismo que con una inmersión que no existe (RF-29, RF-42, RF-47, RF-49, HU-61 CA-2, HU-38 CA-4, HU-43 CA-3, HU-44 CA-2, HU-45 CA-9, HU-52 CA-3, HU-59 CA-3).

#### Scenario: Desaparece para los demás
- **GIVEN** una inmersión recién ocultada, guardada como favorita por otro buceador
- **WHEN** ese buceador recorre el feed, la búsqueda, el mapa y sus favoritas, o abre su enlace con y sin sesión
- **THEN** no la ve en ninguno y el enlace muestra «inmersión no disponible»

#### Scenario: Con la ficha abierta
- **GIVEN** un buceador con la ficha de una inmersión abierta que el administrador acaba de ocultar
- **WHEN** da «me gusta» o abre una foto
- **THEN** ve que no está disponible y no se realiza nada

### Requirement: Sigue oculta pase lo que pase
Una inmersión oculta SHALL seguir oculta aunque su autor la edite, la pase a privada o la vuelva a hacer pública. Solo un administrador SHALL poder volver a mostrarla. Su autor SHALL poder editarla y eliminarla (RF-49, HU-61 CA-3, CA-4, HU-26 CA-9, HU-27 CA-7, HU-37 CA-7).

#### Scenario: Editar
- **WHEN** el autor edita una inmersión oculta
- **THEN** se guardan los cambios y sigue oculta

#### Scenario: Cambiar la visibilidad
- **WHEN** el autor pasa una inmersión oculta a privada y después a pública
- **THEN** sigue oculta

#### Scenario: Sin acceso desde la edición
- **WHEN** se envía al servidor una edición de la inmersión que intenta quitarle la marca de oculta
- **THEN** sigue oculta

### Requirement: Lo que ve el autor de una oculta
El autor de una inmersión oculta SHALL seguir viéndola en su listado, su mapa y su ficha con todo su contenido, marcada como «oculta por moderación» de forma perceptible sin color, también junto a «privada» si lo es. La ficha SHALL explicarle que los demás no pueden verla, sin el motivo, y MUST NOT ofrecerle compartirla. Al volver a mostrarse SHALL desaparecer la marca (RF-24, RF-25, RF-28, RF-44, HU-37, HU-31 CA-3, CA-4, HU-32 CA-3, HU-55 CA-2).

#### Scenario: En el listado y en el mapa
- **GIVEN** una inmersión oculta y otra oculta y privada
- **WHEN** su autor abre su listado y su mapa
- **THEN** las ve, la primera marcada como «oculta por moderación» y la segunda con las dos marcas, con texto e icono

#### Scenario: En la ficha
- **WHEN** el autor abre la ficha de una inmersión oculta
- **THEN** ve todo su contenido y el aviso «Oculta por moderación: los demás no pueden verla», sin motivo y sin opciones de compartir

#### Scenario: Vuelve a mostrarse
- **WHEN** el administrador vuelve a mostrar la inmersión y su autor la consulta
- **THEN** ya no tiene la marca

### Requirement: Compartir una oculta
Una inmersión oculta MUST NOT poder compartirse. Su autor SHALL ver que no puede compartirla porque está oculta por moderación, y si además es privada, MUST NOT indicársele que basta con hacerla pública. Si se oculta con la ficha abierta, pulsar compartir MUST NOT abrir la red social y SHALL explicarse por qué (RF-44, HU-55 CA-2, CA-5, CA-6).

#### Scenario: Oculta y privada
- **WHEN** el autor abre la ficha de una inmersión suya oculta y privada
- **THEN** ve que no puede compartirla porque está oculta por moderación, sin la indicación de hacerla pública

#### Scenario: Se oculta con la ficha abierta
- **GIVEN** el autor con la ficha de su inmersión pública abierta
- **WHEN** el administrador la oculta y el autor pulsa compartir por WhatsApp
- **THEN** no se abre WhatsApp y se le explica que está oculta por moderación

### Requirement: Volver a mostrar una inmersión
El administrador SHALL poder volver a mostrar una inmersión oculta, sin confirmación, desde su ficha de moderación o desde el listado de ocultas, de donde sale. Deja de estar oculta y, si su autor no está bloqueado, los demás SHALL volver a verla con sus «me gusta», favoritas y enlaces. MUST NOT avisarse al autor. Si ya estaba visible, SHALL seguir así sin error (RF-42, RF-50, RF-54, HU-62 CA-1 a CA-7, CA-10, CA-12).

#### Scenario: Reaparece
- **WHEN** el administrador vuelve a mostrar una inmersión desde el listado de ocultas
- **THEN** se muestra sin confirmación, sale del listado y otro buceador la ve en el feed con sus «me gusta»

#### Scenario: Autor bloqueado
- **GIVEN** una inmersión oculta de un usuario bloqueado
- **WHEN** el administrador la vuelve a mostrar
- **THEN** deja de estar oculta, pero los demás no la ven mientras el autor siga bloqueado

#### Scenario: Ya la había mostrado otro
- **GIVEN** una inmersión que otro administrador acaba de volver a mostrar
- **WHEN** el administrador pulsa «Volver a mostrar»
- **THEN** sigue visible, no se produce ningún error y sale del listado de ocultas

### Requirement: Eliminar una inmersión como moderación
El administrador SHALL poder eliminar de forma definitiva una inmersión pública de otro, también oculta, tras confirmarlo en un diálogo que indique el título, el autor y que no se puede deshacer. Se SHALL borrar con sus fotos, «me gusta» y favoritas, sin avisar al autor, y SHALL volver a la pantalla de origen con un aviso de que se ha eliminado (RF-47, RF-51, HU-63 CA-1 a CA-9, CA-15).

#### Scenario: Confirmación
- **WHEN** el administrador pulsa «Eliminar» en una inmersión pública de otro
- **THEN** se le pide confirmación indicando el título, el autor y que no se puede deshacer

#### Scenario: Cancela
- **WHEN** el administrador cancela la confirmación
- **THEN** la inmersión no cambia

#### Scenario: Eliminar
- **WHEN** el administrador confirma la eliminación desde el listado de ocultas
- **THEN** la inmersión, sus fotos, sus «me gusta» y sus favoritas dejan de existir, nadie puede recuperarla, su enlace muestra «inmersión no disponible», su autor ya no la ve, y el administrador vuelve al listado con el aviso «Inmersión eliminada» y sin ella en la lista

#### Scenario: El autor la está editando
- **GIVEN** una inmersión que el administrador elimina mientras su autor la edita
- **WHEN** el autor intenta guardar
- **THEN** se avisa de que ya no existe y no vuelve a crearse

### Requirement: Cambios mientras tanto y fallos
Si la inmersión ha pasado a privada o se ha eliminado mientras el administrador la tenía en pantalla o con la confirmación abierta, cualquier acción de moderación MUST NOT realizarse y SHALL indicarse que ya no está disponible, quitándola del listado en el que estuviera. Si falla la conexión, SHALL avisarse y la inmersión MUST NOT cambiar (HU-61 CA-12, CA-15, HU-62 CA-8, CA-9, CA-11, HU-63 CA-11, CA-13, CA-14, HU-64 CA-11).

#### Scenario: Pasa a privada antes de confirmar
- **GIVEN** un administrador con la confirmación de eliminar abierta
- **WHEN** el autor pasa la inmersión a privada y el administrador confirma
- **THEN** no se elimina y ve que ya no está disponible

#### Scenario: Eliminada mientras tanto
- **GIVEN** una inmersión del listado de ocultas que su autor ya ha eliminado
- **WHEN** el administrador pulsa «Volver a mostrar»
- **THEN** ve que ya no existe y sale del listado

#### Scenario: Fallo de conexión
- **GIVEN** un administrador sin conexión
- **WHEN** intenta ocultar, volver a mostrar o confirmar una eliminación
- **THEN** se le avisa y la inmersión no cambia

### Requirement: Listado de inmersiones ocultas
El administrador SHALL poder consultar las inmersiones públicas ocultas, por cualquier administrador, con la ocultada más recientemente primero, cargadas por partes. Cada una SHALL mostrar título, autor, fecha, país, primera foto si la tiene, cuándo se ocultó y si su autor está bloqueado. MUST NOT incluir las que su autor tiene como privadas, las eliminadas ni las de autores dados de baja (RF-9, RF-63, HU-78 CA-1 a CA-3, CA-6 a CA-10, CA-12, HU-28 CA-8, HU-64 CA-6, CA-7).

#### Scenario: Orden y contenido
- **GIVEN** tres inmersiones ocultadas por dos administradores el lunes, el martes y el miércoles, una de ellas de un autor bloqueado
- **WHEN** uno de ellos abre el listado
- **THEN** ve las tres en el orden miércoles, martes y lunes, con sus datos, cuándo se ocultó cada una y la indicación «Autor bloqueado» en la que corresponde

#### Scenario: Pasa a privada y vuelve a pública
- **GIVEN** una inmersión oculta que su autor pasa a privada
- **WHEN** el administrador consulta el listado
- **THEN** no aparece ni puede abrirla, y cuando el autor la vuelve a hacer pública aparece de nuevo, todavía oculta

#### Scenario: La elimina su autor
- **WHEN** el autor elimina una inmersión oculta, o se da de baja
- **THEN** ya no está en el listado

#### Scenario: Muchas ocultas
- **GIVEN** 60 inmersiones ocultas
- **WHEN** el administrador recorre el listado
- **THEN** se van cargando y puede llegar a todas

### Requirement: Revisar una oculta y recorrer el listado
Desde el listado de ocultas, el administrador SHALL poder abrir la ficha completa de cada una, marcada como oculta, con «Volver a mostrar» y «Eliminar», y sin «me gusta» ni favorita. Al volver SHALL seguir en el mismo punto. Sin ocultas SHALL indicarse, y si falla la carga SHALL avisarse con «Reintentar» sin decir que no hay ninguna. Con 360 px MUST NOT necesitar desplazamiento horizontal (RNF-1, RF-63, HU-61 CA-16, HU-65 CA-16, HU-78 CA-4, CA-5, CA-11, CA-13, CA-15, CA-16).

#### Scenario: Revisar la ficha
- **WHEN** el administrador abre una inmersión del listado de ocultas
- **THEN** ve su ficha completa, con fotos y vídeo, marcada como oculta, con «Volver a mostrar» y «Eliminar», y sin «me gusta» ni favorita

#### Scenario: Volver al listado
- **GIVEN** un administrador que abre una ficha desde un punto avanzado del listado
- **WHEN** vuelve
- **THEN** sigue en el mismo punto

#### Scenario: Sin ocultas
- **WHEN** se abre el listado sin ninguna inmersión oculta
- **THEN** se ve un mensaje que lo indica

#### Scenario: Fallo de carga
- **WHEN** el listado no se puede cargar
- **THEN** se ve un aviso con «Reintentar» y no se dice que no hay ninguna

#### Scenario: En el móvil
- **WHEN** se usa el listado con 360 px de ancho
- **THEN** se ve sin desplazarse en horizontal
