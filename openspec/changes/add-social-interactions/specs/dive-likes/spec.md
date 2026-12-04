# Spec Delta

## Purpose

Permite valorar las inmersiones públicas de otros con un «me gusta» y ver en cada ficha cuántos tiene, sin saber quién los ha dado.

## ADDED Requirements

### Requirement: Dar y quitar «me gusta»
Un buceador con sesión SHALL poder dar y quitar su «me gusta» desde la ficha de una inmersión de otro que pueda ver, y solo desde la ficha. Cada persona MUST contar como máximo un «me gusta» por inmersión. Quitarlo MUST NOT pedir confirmación ni afectar a los «me gusta» de los demás. El estado SHALL recordarse en cualquier dispositivo (RF-37, HU-47 CA-1, CA-3, CA-4, CA-6, HU-48 CA-1, CA-3, CA-4, CA-6).

#### Scenario: Dar «me gusta»
- **GIVEN** la ficha de una inmersión pública de otro
- **WHEN** el buceador pulsa «Me gusta»
- **THEN** queda registrado como suyo y el botón indica que ya lo ha dado

#### Scenario: Uno por persona
- **GIVEN** una inmersión a la que el buceador ya ha dado «me gusta»
- **WHEN** vuelve a la ficha, o envía otra vez la misma petición al servidor
- **THEN** sigue contando un solo «me gusta» suyo

#### Scenario: Se recuerda
- **GIVEN** un buceador que dio «me gusta» desde el móvil
- **WHEN** abre la ficha otro día desde el ordenador
- **THEN** ve que ya lo ha dado

#### Scenario: Quitarlo sin confirmación
- **GIVEN** una inmersión con «me gusta» del buceador y de otras dos personas
- **WHEN** el buceador lo quita
- **THEN** se quita sin pedir confirmación, deja de contar como suyo y siguen contando los otros dos

#### Scenario: Volver a darlo
- **GIVEN** un buceador que quitó su «me gusta»
- **WHEN** lo vuelve a dar
- **THEN** cuenta una sola vez

#### Scenario: Solo desde la ficha
- **WHEN** un buceador mira una inmersión en el feed, en la lista de un usuario, en el mapa o en sus favoritas
- **THEN** no hay forma de dar «me gusta» sin abrir la ficha

### Requirement: Solo a inmersiones públicas de otros
El buceador MUST NOT poder dar «me gusta» a sus propias inmersiones ni a una inmersión que no puede ver. Si la inmersión ha dejado de estar disponible mientras se veía su ficha, SHALL indicarse que no está disponible y MUST NOT registrarse nada (RF-36, RF-40, HU-47 CA-5, CA-9).

#### Scenario: No a las propias
- **WHEN** un buceador abre la ficha de una inmersión suya
- **THEN** no hay botón para darle «me gusta», y si se envía la petición al servidor, se rechaza

#### Scenario: Ya no disponible
- **GIVEN** un buceador con la ficha de una inmersión de otro abierta
- **WHEN** el autor la pasa a privada y el buceador pulsa «Me gusta»
- **THEN** ve que la inmersión no está disponible y no se registra ningún «me gusta»

#### Scenario: Privada por la dirección del servidor
- **WHEN** se pide dar «me gusta» a una inmersión privada de otro y a una inexistente
- **THEN** las dos respuestas son idénticas y no se registra nada

### Requirement: Respuesta inmediata, pulsaciones seguidas y fallos
Al pulsar el botón, el estado y el número SHALL cambiar al momento. Con varias pulsaciones seguidas, MUST quedar el estado de la última, con un «me gusta» como máximo. Si no se puede guardar, SHALL avisarse y el botón y el número MUST volver a como estaban (HU-47 CA-2, CA-7, CA-8, HU-48 CA-2, CA-5).

#### Scenario: El número sube y baja
- **GIVEN** una ficha con 4 «me gusta»
- **WHEN** el buceador da el suyo y después lo quita
- **THEN** el número pasa a 5 y vuelve a 4

#### Scenario: Pulsaciones seguidas
- **GIVEN** una inmersión sin «me gusta» del buceador
- **WHEN** pulsa el botón tres veces muy rápido
- **THEN** queda con su «me gusta» dado y el número ha subido en uno

#### Scenario: Fallo al darlo
- **GIVEN** un buceador sin conexión
- **WHEN** pulsa «Me gusta»
- **THEN** se le avisa y el botón y el número vuelven a como estaban

#### Scenario: Fallo al quitarlo
- **GIVEN** un buceador sin conexión con su «me gusta» dado
- **WHEN** lo quita
- **THEN** se le avisa y el botón y el número vuelven a como estaban

### Requirement: Sin aviso al autor
Dar o quitar un «me gusta» MUST NOT notificar al autor de ninguna forma (PRD §4.2, HU-47 CA-10).

#### Scenario: Sin aviso
- **WHEN** un buceador da «me gusta» a una inmersión de otro
- **THEN** el autor no recibe ningún correo ni aviso en la aplicación

### Requirement: Botón accesible
El botón de «me gusta» SHALL poder usarse con el teclado, y su estado SHALL percibirse sin depender del color, también con un lector de pantalla (RNF-10, HU-47 CA-11).

#### Scenario: Con lector de pantalla
- **WHEN** un buceador con lector de pantalla llega al botón
- **THEN** oye su nombre, si está pulsado o no y el número de «me gusta», y puede pulsarlo con el teclado

#### Scenario: Sin color
- **WHEN** se ve el botón en escala de grises
- **THEN** se distingue si ya se ha dado «me gusta» por la forma del icono y el texto

### Requirement: Número de «me gusta» en la ficha
Toda ficha que alguien puede ver SHALL mostrar cuántos «me gusta» tiene la inmersión, también cero, y también al autor en las suyas, incluidas las privadas. MUST NOT indicarse quién los ha dado. El número SHALL estar al día al abrir la ficha (RF-27, RF-38, HU-36 CA-1 a CA-6).

#### Scenario: Ninguno
- **WHEN** se abre la ficha de una inmersión sin «me gusta»
- **THEN** se muestra cero

#### Scenario: En las propias
- **GIVEN** una inmersión del buceador con 7 «me gusta»
- **WHEN** abre su ficha
- **THEN** ve el 7, no puede dar el suyo y no se le dice quién los ha dado

#### Scenario: Privada
- **GIVEN** una inmersión con 3 «me gusta» que su autor ha pasado a privada
- **WHEN** el autor abre la ficha
- **THEN** sigue viendo el 3

#### Scenario: Vuelve a ser pública
- **GIVEN** esa inmersión, que su autor vuelve a hacer pública
- **WHEN** otro buceador abre la ficha
- **THEN** ve el 3 y, si era uno de quienes lo dieron, ve su «me gusta» dado

#### Scenario: Al abrir
- **GIVEN** una inmersión que ha recibido dos «me gusta» nuevos
- **WHEN** el autor abre la ficha
- **THEN** ve el número actualizado

#### Scenario: Sin nombres en el servidor
- **WHEN** se pide al servidor la ficha de una inmersión
- **THEN** la respuesta incluye el número de «me gusta» y, para quien la ve, si ha dado el suyo, pero no quién los ha dado

### Requirement: Los «me gusta» de quien se da de baja
Al darse de baja un usuario, sus «me gusta» MUST eliminarse y dejar de contar. Al eliminarse una inmersión, MUST eliminarse sus «me gusta» (RF-9, RF-22, HU-36 CA-7).

#### Scenario: Baja de quien lo dio
- **GIVEN** una inmersión con 5 «me gusta», uno de ellos de un usuario que se da de baja
- **WHEN** se abre la ficha
- **THEN** muestra 4
