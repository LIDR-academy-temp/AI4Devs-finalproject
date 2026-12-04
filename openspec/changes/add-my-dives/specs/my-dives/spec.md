# Spec Delta

## Purpose

Da al buceador su historial: un listado y un mapa con todas sus inmersiones, y solo las suyas, desde los que llegar a la ficha de cada una.

## ADDED Requirements

### Requirement: Listado de mis inmersiones
Un buceador con sesión SHALL ver un listado con todas sus inmersiones, públicas y privadas, y MUST NOT ver en él ninguna ajena (RF-23, HU-30 CA-1, CA-3).

#### Scenario: Todas las mías
- **GIVEN** un buceador con inmersiones públicas y privadas
- **WHEN** abre su listado
- **THEN** ve todas ellas

#### Scenario: Solo las mías
- **GIVEN** otros usuarios con inmersiones públicas
- **WHEN** un buceador abre su listado
- **THEN** no ve ninguna ajena

### Requirement: Orden del listado
El listado SHALL ordenarse por fecha de la inmersión, de la más reciente a la más antigua. En la misma fecha, SHALL ir primero la de hora más tarde, y después las que no tienen hora, empezando por la registrada más recientemente (RF-23, HU-30 CA-2, CA-4).

#### Scenario: Distintas fechas
- **GIVEN** inmersiones del 3 de mayo, del 10 de junio y del 1 de abril
- **WHEN** se abre el listado
- **THEN** aparecen en el orden 10 de junio, 3 de mayo y 1 de abril

#### Scenario: Mismo día
- **GIVEN** cuatro inmersiones del mismo día: a las 9:00, a las 15:00, y dos sin hora registradas en ese orden
- **WHEN** se ordenan
- **THEN** aparecen la de las 15:00, la de las 9:00, la segunda sin hora registrada y la primera sin hora registrada

### Requirement: Contenido de cada inmersión del listado
Cada inmersión del listado SHALL mostrar su título, su fecha, su país, su profundidad, su duración, su primera foto si la tiene y su visibilidad (HU-30 CA-5).

#### Scenario: Con foto
- **GIVEN** una inmersión con dos fotos
- **WHEN** aparece en el listado
- **THEN** muestra el título, la fecha, el país, la profundidad, la duración, la miniatura de la primera foto y su visibilidad

#### Scenario: Sin foto
- **GIVEN** una inmersión sin fotos
- **WHEN** aparece en el listado
- **THEN** muestra sus datos sin ninguna imagen de relleno que parezca una foto

### Requirement: Visibilidad en el listado y en el mapa
El listado y el mapa SHALL indicar si cada inmersión es pública o privada con un texto o un icono con nombre accesible, sin depender solo del color, en el idioma de la interfaz y reflejando su estado actual (RF-24, HU-31 CA-1, CA-2, CA-5 a CA-7, HU-32 CA-9).

#### Scenario: Pública y privada
- **GIVEN** una inmersión pública y otra privada
- **WHEN** aparecen en el listado
- **THEN** una está indicada como pública y la otra como privada

#### Scenario: Sin depender del color
- **WHEN** un buceador con un lector de pantalla recorre el listado
- **THEN** oye la visibilidad de cada inmersión

#### Scenario: Privadas en el mapa
- **GIVEN** un buceador con inmersiones públicas y privadas
- **WHEN** mira su mapa
- **THEN** distingue las privadas por la forma o el icono del punto, no solo por su color

#### Scenario: Estado cambiado
- **GIVEN** una inmersión que su autor acaba de pasar de pública a privada
- **WHEN** vuelve al listado
- **THEN** la ve indicada como privada

### Requirement: Carga por partes
El listado SHALL cargarse por partes a medida que se recorre, sin bloquear la pantalla, y MUST permitir llegar hasta la inmersión más antigua, también con el teclado (HU-30 CA-7).

#### Scenario: Cientos de inmersiones
- **GIVEN** un buceador con 300 inmersiones
- **WHEN** recorre el listado hasta el final
- **THEN** se van cargando sin bloquear la pantalla y llega a la más antigua

#### Scenario: Con el teclado
- **GIVEN** un buceador que usa solo el teclado
- **WHEN** llega al final de lo cargado
- **THEN** puede pedir cargar más

### Requirement: Listado al día y en el mismo punto
Al volver al listado desde una ficha, el buceador SHALL seguir en el mismo punto. Tras crear, editar o eliminar una inmersión, el listado SHALL mostrar el cambio (HU-30 CA-8, CA-10).

#### Scenario: Volver al listado
- **GIVEN** un buceador que abre la ficha de la inmersión número 45 del listado
- **WHEN** vuelve
- **THEN** sigue en el mismo punto, con esa inmersión a la vista

#### Scenario: Tras un cambio
- **GIVEN** un buceador que acaba de cambiar la fecha de una inmersión
- **WHEN** vuelve al listado
- **THEN** la inmersión aparece con la fecha nueva en el lugar que le corresponde

### Requirement: Listado vacío o con error
Sin inmersiones, el listado SHALL invitar a registrar la primera. Si no se puede cargar, SHALL mostrar un aviso con la opción de reintentarlo y MUST NOT decir que no hay inmersiones (HU-30 CA-6, CA-9).

#### Scenario: Sin inmersiones
- **WHEN** un buceador sin inmersiones abre su listado
- **THEN** ve un mensaje que le invita a registrar la primera, con un acceso para hacerlo

#### Scenario: Fallo de carga
- **WHEN** el listado no se puede cargar
- **THEN** se ve un aviso con «Reintentar» y no se dice que no hay inmersiones

### Requirement: Mapa de mis inmersiones
Un buceador con sesión SHALL ver un mapa con un punto por cada una de sus inmersiones, públicas y privadas, y MUST NOT ver en él puntos ajenos. Al abrirlo, el mapa SHALL encuadrarse para mostrarlas todas (RF-25, HU-32 CA-1 a CA-4).

#### Scenario: Un punto por inmersión
- **GIVEN** un buceador con inmersiones en España, Egipto y México
- **WHEN** abre su mapa
- **THEN** ve un punto por cada una, encuadradas todas en la vista inicial

#### Scenario: Solo las mías
- **GIVEN** otros usuarios con inmersiones públicas
- **WHEN** un buceador abre su mapa
- **THEN** no ve puntos ajenos

### Requirement: Puntos agrupados
Las inmersiones en el mismo sitio o muy cerca SHALL agruparse indicando cuántas son, y el buceador SHALL poder llegar a cada una (HU-32 CA-5).

#### Scenario: Mismo sitio
- **GIVEN** cinco inmersiones en las Islas Medas
- **WHEN** se ve el mapa con toda España
- **THEN** aparece un grupo con el número 5, y al ampliarlo o pulsarlo se puede llegar a cada una

### Requirement: Del mapa a la ficha y vuelta
Al pulsar el punto de una inmersión, el buceador SHALL poder abrir su ficha. Al volver atrás, el mapa SHALL seguir en la misma zona y con el mismo zoom (RF-26, HU-32 CA-10).

#### Scenario: Volver al mapa
- **GIVEN** un buceador que abre una ficha desde una zona ampliada del mapa
- **WHEN** vuelve atrás
- **THEN** el mapa sigue en la misma zona y con el mismo zoom

### Requirement: Mapa vacío, no disponible o sin ratón
Sin inmersiones, el mapa SHALL mostrarse sin puntos y con una invitación a registrar la primera. Si no carga, SHALL mostrar un aviso con «Reintentar» y el listado MUST seguir funcionando. Quien usa el teclado o un lector de pantalla SHALL poder llegar a cada inmersión desde el mapa o, de forma equivalente, desde el listado (HU-32 CA-6 a CA-8).

#### Scenario: Sin inmersiones
- **WHEN** un buceador sin inmersiones abre su mapa
- **THEN** ve el mapa sin puntos y una invitación a registrar la primera

#### Scenario: Mapa no disponible
- **WHEN** el mapa no se carga
- **THEN** se ve un aviso con «Reintentar» y el acceso al listado sigue funcionando

#### Scenario: Sin ratón
- **WHEN** un buceador que usa solo el teclado está en el mapa
- **THEN** puede llegar a la ficha de cada inmersión desde los puntos o, con un acceso visible, desde el listado

### Requirement: Navegación a mis inmersiones
La cabecera de la aplicación SHALL ofrecer «Mis inmersiones», con el listado y el mapa a un paso uno del otro, y el listado y el mapa MUST funcionar en pantallas de 360 px sin desplazamiento horizontal (HU-30 CA-11).

#### Scenario: Desde cualquier pantalla
- **WHEN** un buceador pulsa «Mis inmersiones» en la cabecera
- **THEN** llega a su listado, desde el que puede pasar al mapa y volver

#### Scenario: En el móvil
- **WHEN** se usa el listado o el mapa en una pantalla de 360 px de ancho
- **THEN** se ven sin desplazarse en horizontal
