# Spec Delta

## Purpose

Permite guardar como favoritas las inmersiones públicas de otros y volver a ellas desde un listado privado que solo muestra las que siguen disponibles.

## ADDED Requirements

### Requirement: Guardar y quitar favoritas
Un buceador con sesión SHALL poder guardar como favorita, desde su ficha, una inmersión de otro que pueda ver, sin límite y como mucho una vez cada una, y quitarla desde la ficha o desde el listado sin confirmación. Las favoritas MUST ser independientes de los «me gusta» y quitarlas MUST NOT cambiar la inmersión (RF-39, HU-49 CA-1, CA-2, CA-5, CA-7, HU-50 CA-1 a CA-3, CA-5).

#### Scenario: Guardar
- **GIVEN** la ficha de una inmersión pública de otro
- **WHEN** el buceador pulsa «Guardar en favoritas»
- **THEN** queda en sus favoritas y el botón indica que ya está guardada

#### Scenario: No dos veces
- **GIVEN** una inmersión ya guardada
- **WHEN** el buceador abre su ficha, o envía otra vez la misma petición al servidor
- **THEN** ve que está en favoritas y sigue estando una sola vez en su listado

#### Scenario: Independiente del «me gusta»
- **WHEN** el buceador guarda una favorita sin haber dado «me gusta», y después da «me gusta» a otra inmersión sin guardarla
- **THEN** la primera no tiene su «me gusta» y la segunda no está en sus favoritas

#### Scenario: Sin límite
- **GIVEN** un buceador con 500 favoritas
- **WHEN** guarda otra
- **THEN** se admite

#### Scenario: Quitar desde la ficha
- **GIVEN** la ficha de una favorita con el «me gusta» del buceador
- **WHEN** la quita de favoritas
- **THEN** se quita sin confirmación, deja de estar en su listado y conserva su «me gusta»

### Requirement: Solo inmersiones públicas de otros
El buceador MUST NOT poder guardar como favorita una inmersión propia ni una que no puede ver. Si la inmersión ha dejado de estar disponible mientras se veía su ficha, SHALL indicarse que no está disponible y MUST NOT guardarse (RF-36, RF-39, RF-40, HU-49 CA-3, CA-4, CA-9).

#### Scenario: No las propias
- **WHEN** un buceador abre la ficha de una inmersión suya
- **THEN** no hay botón para guardarla, y si se envía la petición al servidor, se rechaza

#### Scenario: Privada de otro
- **WHEN** se pide guardar una inmersión privada de otro y una inexistente
- **THEN** las dos respuestas son idénticas y no se guarda nada

#### Scenario: Ya no disponible
- **GIVEN** un buceador con la ficha de una inmersión de otro abierta
- **WHEN** el autor la elimina y el buceador pulsa «Guardar en favoritas»
- **THEN** ve que la inmersión no está disponible y no se guarda

### Requirement: Las favoritas son privadas
Nadie más que el propio buceador SHALL poder saber qué inmersiones ha guardado. MUST NOT mostrarse ni devolverse en ninguna respuesta cuántas personas han guardado una inmersión (RF-39, HU-49 CA-6, HU-51 CA-2).

#### Scenario: Solo suyas
- **GIVEN** dos buceadores con favoritas
- **WHEN** uno abre su listado
- **THEN** solo ve las que él ha guardado

#### Scenario: Ni el autor
- **GIVEN** una inmersión guardada por diez personas
- **WHEN** su autor u otro buceador abren la ficha, o la piden al servidor
- **THEN** no aparece cuántos la han guardado ni quién

### Requirement: Respuesta inmediata y fallos al guardar o quitar
Al pulsar el botón de favorita, su estado SHALL cambiar al momento. Con varias pulsaciones seguidas, MUST quedar el estado de la última. Si no se puede guardar o quitar, SHALL avisarse y el estado MUST volver a como estaba (HU-49 CA-8, HU-50 CA-6).

#### Scenario: Fallo al guardar
- **GIVEN** un buceador sin conexión
- **WHEN** pulsa «Guardar en favoritas»
- **THEN** se le avisa y no aparece como guardada

#### Scenario: Fallo al quitar
- **GIVEN** un buceador sin conexión
- **WHEN** quita una favorita desde la ficha o desde el listado
- **THEN** se le avisa y sigue en favoritas

### Requirement: Botón accesible
El botón de favorita SHALL poder usarse con el teclado, y su estado SHALL percibirse sin depender del color, también con un lector de pantalla (RNF-10, HU-49 CA-10).

#### Scenario: Con lector de pantalla
- **WHEN** un buceador con lector de pantalla llega al botón
- **THEN** oye su nombre y si la inmersión ya es favorita, y puede pulsarlo con el teclado

### Requirement: Listado de favoritas
El buceador SHALL poder consultar el listado de sus favoritas, con la guardada más recientemente primero. Cada una SHALL mostrar el título, la fecha, el país, el autor, la profundidad, la duración y la primera foto si la tiene, con los datos actuales de la inmersión. Al pulsarla SHALL abrirse su ficha (RF-41, HU-51 CA-1, CA-3 a CA-5, CA-10).

#### Scenario: Orden
- **GIVEN** tres favoritas guardadas el lunes, el martes y el miércoles
- **WHEN** se muestra el listado
- **THEN** aparecen en el orden miércoles, martes y lunes, sea cual sea la fecha de inmersión

#### Scenario: Qué muestra cada una
- **WHEN** el buceador mira una favorita del listado
- **THEN** ve el título, la fecha, el país, el nombre visible del autor, la profundidad, la duración y la primera foto si la tiene

#### Scenario: Datos al día
- **GIVEN** una favorita cuyo autor ha cambiado el título
- **WHEN** el buceador abre el listado
- **THEN** ve el título nuevo

#### Scenario: Abrir la ficha
- **WHEN** el buceador pulsa una favorita
- **THEN** se abre su ficha

### Requirement: Recorrer el listado de favoritas
El listado SHALL cargarse por partes hasta la última favorita. Al volver de una ficha, el buceador SHALL seguir en el mismo punto. Sin favoritas SHALL explicarse cómo guardarlas, y si falla la carga SHALL avisarse con la opción de reintentarlo, sin decir que no hay favoritas. Con 360 px de ancho MUST NOT necesitar desplazamiento horizontal (RNF-1, HU-51 CA-6 a CA-9, CA-11).

#### Scenario: Muchas favoritas
- **GIVEN** un buceador con 120 favoritas
- **WHEN** recorre el listado
- **THEN** se van cargando y puede llegar a todas

#### Scenario: Volver al listado
- **GIVEN** un buceador que abre una ficha desde un punto avanzado de sus favoritas
- **WHEN** vuelve
- **THEN** sigue en el mismo punto

#### Scenario: Sin favoritas
- **WHEN** un buceador sin favoritas abre el listado
- **THEN** ve un mensaje que explica cómo guardarlas y un acceso al feed

#### Scenario: Fallo de carga
- **WHEN** el listado no se puede cargar
- **THEN** se ve un aviso con «Reintentar» y no se dice que no hay favoritas

#### Scenario: En el móvil
- **WHEN** se usa el listado con 360 px de ancho
- **THEN** se ve sin desplazarse en horizontal

### Requirement: Deshacer al quitar desde el listado
Al quitar una favorita desde el listado, SHALL desaparecer de él sin abrir su ficha, y en su lugar SHALL ofrecerse, hasta salir del listado, volver a guardarla en ese momento (HU-50 CA-2, CA-4).

#### Scenario: Quitar desde el listado
- **WHEN** el buceador quita una favorita desde el listado
- **THEN** su tarjeta se sustituye por el aviso «Quitada de favoritas» con el botón «Deshacer», y el lector de pantalla lo anuncia

#### Scenario: Deshacer
- **GIVEN** una favorita recién quitada desde el listado
- **WHEN** el buceador pulsa «Deshacer»
- **THEN** vuelve a estar en sus favoritas sin tener que buscarla

#### Scenario: Sin prisa
- **GIVEN** una favorita recién quitada desde el listado
- **WHEN** pasan varios minutos sin que el buceador salga del listado
- **THEN** «Deshacer» sigue disponible

### Requirement: Favoritas que dejan de estar disponibles
El listado SHALL mostrar solo las favoritas que el buceador puede ver en ese momento, sin huecos ni avisos por las demás. Una que pasa a privada SHALL volver a aparecer si vuelve a ser pública, y una eliminada o de un autor dado de baja MUST desaparecer para siempre. Si se pulsa una que acaba de dejar de estar disponible, SHALL indicarse y MUST salir de la lista (RF-9, RF-42, HU-52 CA-1, CA-2, CA-5, CA-6, CA-8, CA-9).

#### Scenario: Pasa a privada y vuelve a ser pública
- **GIVEN** una favorita que su autor pasa a privada
- **WHEN** el buceador abre sus favoritas
- **THEN** no aparece, ni un hueco ni un aviso en su lugar, y cuando el autor la vuelve a hacer pública, aparece otra vez en su posición original

#### Scenario: Se elimina
- **GIVEN** una favorita que su autor elimina
- **WHEN** se abre el listado
- **THEN** no aparece y, aunque se cree otra inmersión, no vuelve

#### Scenario: Autor dado de baja
- **GIVEN** una favorita de un usuario que se da de baja
- **WHEN** se abre el listado
- **THEN** no aparece nunca más

#### Scenario: Con la lista abierta
- **GIVEN** el listado en pantalla y una favorita que su autor acaba de pasar a privada
- **WHEN** el buceador la pulsa
- **THEN** ve que no está disponible y, al volver, ya no está en la lista

### Requirement: Las favoritas de quien se da de baja
Al darse de baja un usuario, sus favoritas MUST eliminarse (RF-9).

#### Scenario: Baja
- **GIVEN** un buceador con favoritas que se da de baja
- **WHEN** se consulta la base de datos
- **THEN** no queda ninguna de sus favoritas
