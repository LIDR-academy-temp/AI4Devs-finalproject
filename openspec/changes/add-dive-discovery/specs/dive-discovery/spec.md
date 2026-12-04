# Spec Delta

## Purpose

Permite descubrir las inmersiones públicas de otros buceadores en un feed y en un mapa, y afinar lo que se ve filtrando por país y por texto del título.

## ADDED Requirements

### Requirement: Feed de inmersiones de otros
Un buceador con sesión SHALL ver un feed con las inmersiones públicas de otros usuarios que puede ver. MUST NOT aparecer en él sus propias inmersiones ni ninguna privada (RF-29, RF-36, HU-38 CA-1 a CA-3).

#### Scenario: Públicas de otros
- **GIVEN** varias inmersiones públicas de otros usuarios
- **WHEN** un buceador abre el feed
- **THEN** las ve

#### Scenario: Sin las propias
- **GIVEN** un buceador con inmersiones públicas
- **WHEN** abre el feed
- **THEN** no aparece ninguna suya

#### Scenario: Sin privadas
- **GIVEN** una inmersión privada de otro
- **WHEN** un buceador abre el feed
- **THEN** no aparece

### Requirement: El feed es la pantalla de entrada
Al entrar en la aplicación sin venir de un enlace ni de una sesión caducada, el buceador SHALL ver el feed, sin filtros aplicados. Desde el feed SHALL tener a la vista la forma de registrar una inmersión (RF-29, HU-38 CA-15, CA-16, HU-41 CA-8).

#### Scenario: Entrar
- **WHEN** un buceador inicia sesión desde la pantalla de acceso, sin un destino pendiente
- **THEN** ve el feed

#### Scenario: Nueva sesión sin filtros
- **GIVEN** un buceador que dejó filtros aplicados en el feed y cerró sesión
- **WHEN** vuelve a iniciar sesión
- **THEN** ve el feed sin filtros

#### Scenario: Registrar desde el feed
- **WHEN** un buceador en el feed quiere registrar una inmersión
- **THEN** tiene a la vista un acceso para hacerlo, sin buscarlo en menús

### Requirement: Orden y contenido del feed
El feed SHALL ordenarse por fecha de inmersión, de la más reciente a la más antigua, con el mismo criterio para el mismo día que el listado propio, también cuando hay filtros. Cada inmersión SHALL mostrar título, fecha, país, autor, profundidad, duración y su primera foto si la tiene (RF-30, HU-38 CA-6 a CA-8, HU-41 CA-2).

#### Scenario: Orden por fecha de inmersión
- **GIVEN** una inmersión del 1 de marzo registrada hoy y otra del 5 de abril registrada hace un mes
- **WHEN** se ve el feed
- **THEN** la del 5 de abril aparece antes

#### Scenario: Mismo día
- **GIVEN** varias inmersiones de la misma fecha, con hora y sin hora
- **WHEN** se ordenan
- **THEN** va primero la de hora más tarde, y las que no tienen hora van después, empezando por la registrada más recientemente

#### Scenario: Qué muestra cada una
- **WHEN** un buceador mira una inmersión del feed
- **THEN** ve el título, la fecha, el país, el nombre visible del autor, la profundidad, la duración y la primera foto si la tiene

### Requirement: Recorrer el feed
El feed SHALL cargarse por partes hasta la inmersión más antigua, también con el teclado. Al volver de una ficha, el buceador SHALL seguir en el mismo punto y con los mismos filtros. Sin inmersiones que mostrar SHALL explicarse, y si falla la carga SHALL avisarse con la opción de reintentarlo, sin decir que no hay inmersiones (HU-38 CA-9 a CA-12, HU-41 CA-7).

#### Scenario: Muchas inmersiones
- **GIVEN** un feed con 300 inmersiones
- **WHEN** el buceador lo recorre
- **THEN** se van cargando y puede llegar hasta la más antigua

#### Scenario: Volver al feed
- **GIVEN** un buceador con el feed filtrado que abre una ficha desde un punto avanzado
- **WHEN** vuelve
- **THEN** sigue en el mismo punto y con los mismos filtros

#### Scenario: Feed vacío
- **GIVEN** que no hay ninguna inmersión pública de otros
- **WHEN** el buceador abre el feed
- **THEN** ve un mensaje que lo explica

#### Scenario: Fallo de carga
- **WHEN** el feed no se puede cargar
- **THEN** se ve un aviso con «Reintentar» y no se dice que no hay inmersiones

### Requirement: Rendimiento del feed
En un móvil de gama media con conexión 4G, los primeros resultados del feed MUST aparecer en menos de 3 segundos, también con 1.000 o más inmersiones públicas (RNF-4, RNF-5, HU-38 CA-13, CA-14).

#### Scenario: Con mucho contenido
- **GIVEN** 1.500 inmersiones públicas de otros usuarios
- **WHEN** se abre el feed en las condiciones de un móvil de gama media con 4G
- **THEN** los primeros resultados aparecen en menos de 3 segundos

### Requirement: Filtro por país
El buceador SHALL poder filtrar el feed por un país elegido de una lista. La lista SHALL incluir solo los países y territorios con inmersiones visibles para él, en el idioma de la interfaz y en orden alfabético. Elegir otro país SHALL sustituir al anterior (RF-31, HU-39, HU-46 CA-11).

#### Scenario: Filtrar
- **GIVEN** un feed con inmersiones de España, Egipto y México
- **WHEN** el buceador elige Egipto en la lista
- **THEN** solo ve las de Egipto

#### Scenario: Qué países aparecen
- **GIVEN** un país en el que solo hay inmersiones privadas de otros, o inmersiones propias
- **WHEN** el buceador abre la lista de países
- **THEN** ese país no aparece

#### Scenario: Lista en su idioma
- **WHEN** un buceador con la interfaz en inglés abre la lista
- **THEN** ve los países en inglés y en orden alfabético inglés

#### Scenario: Territorios
- **GIVEN** inmersiones públicas en Bonaire
- **WHEN** se abre la lista y se elige ese territorio
- **THEN** aparece por el nombre del territorio y se ven sus inmersiones

#### Scenario: Un país cada vez
- **GIVEN** un filtro con España elegido
- **WHEN** el buceador elige Portugal
- **THEN** sustituye a España

#### Scenario: País que ya no tiene resultados
- **GIVEN** un país elegido cuyas inmersiones han dejado de estar visibles
- **WHEN** se aplica el filtro
- **THEN** se avisa de que no hay resultados y se puede quitar el filtro

### Requirement: Filtro por texto del título
El buceador SHALL poder filtrar el feed por un texto contenido en cualquier posición del título, sin distinguir mayúsculas ni acentos, y tratando la eñe como «n». Los espacios de los extremos SHALL ignorarse, un texto solo con espacios MUST NOT filtrar, y los símbolos SHALL buscarse tal cual. Solo SHALL buscarse en el título (RF-32, HU-40).

#### Scenario: Contiene el texto
- **GIVEN** una inmersión titulada «Norte de las Medas»
- **WHEN** se busca «de las»
- **THEN** aparece

#### Scenario: Mayúsculas
- **GIVEN** una inmersión titulada «Islas Medas»
- **WHEN** se busca «medas»
- **THEN** aparece

#### Scenario: Acentos en los dos sentidos
- **GIVEN** inmersiones tituladas «Mediterráneo» y «Mediterraneo»
- **WHEN** se busca «mediterraneo» y después «mediterráneo»
- **THEN** aparecen las dos en ambos casos

#### Scenario: La eñe
- **GIVEN** una inmersión titulada «Cañón»
- **WHEN** se busca «canon»
- **THEN** aparece

#### Scenario: Solo el título
- **GIVEN** un texto que solo está en las notas o en el centro de buceo de una inmersión
- **WHEN** se busca
- **THEN** esa inmersión no aparece

#### Scenario: Espacios
- **WHEN** se busca «  medas  » o solo espacios
- **THEN** en el primer caso se busca «medas», y en el segundo no se filtra

#### Scenario: Símbolos
- **GIVEN** una inmersión titulada «100% azul» y otra «1000 azul»
- **WHEN** se busca «100%»
- **THEN** solo aparece «100% azul»

#### Scenario: Sin resultados
- **WHEN** se busca un texto que no está en ningún título
- **THEN** se avisa de que no hay resultados y se puede borrar el filtro

### Requirement: Combinar y quitar filtros
Los filtros de país y título SHALL poder combinarse, y entonces solo SHALL verse las inmersiones que cumplen los dos. Los filtros aplicados SHALL estar a la vista y SHALL poder quitarse uno a uno, conservando el otro, o los dos de una vez (RF-33, HU-39 CA-7, HU-40 CA-9, HU-41 CA-1, CA-3 a CA-6).

#### Scenario: País y título
- **WHEN** un buceador elige España y escribe «medas»
- **THEN** solo ve las inmersiones de España cuyo título contiene «medas»

#### Scenario: Quitar uno
- **GIVEN** los dos filtros aplicados
- **WHEN** el buceador quita el país
- **THEN** se mantiene el texto del título

#### Scenario: Quitar los dos
- **GIVEN** los dos filtros aplicados
- **WHEN** el buceador pide quitar los filtros
- **THEN** ambos se quitan de una vez y ve todas

#### Scenario: Filtros a la vista
- **WHEN** un buceador mira un feed filtrado
- **THEN** ve qué filtros tiene aplicados

#### Scenario: Sin coincidencias
- **WHEN** una combinación de filtros no tiene coincidencias
- **THEN** se avisa y se pueden quitar los filtros

### Requirement: Mapa público
Un buceador con sesión SHALL ver un mapa con un punto por cada inmersión que vería en el feed, con los mismos filtros y las mismas exclusiones. Al pulsar un punto SHALL poder abrir la ficha de esa inmersión (RF-35, RF-36, HU-44 CA-1 a CA-5).

#### Scenario: Públicas de otros
- **GIVEN** inmersiones públicas de otros usuarios
- **WHEN** el buceador abre el mapa público
- **THEN** ve un punto por cada una

#### Scenario: Mismas exclusiones
- **GIVEN** inmersiones propias y privadas de otros
- **WHEN** se abre el mapa público
- **THEN** no aparecen

#### Scenario: Filtros
- **WHEN** un buceador filtra el mapa público por país o por título
- **THEN** solo ve los puntos que cumplen, con las mismas reglas que en el feed

#### Scenario: Abrir la ficha
- **WHEN** el buceador pulsa un punto y elige verlo
- **THEN** se abre la ficha de esa inmersión

### Requirement: Filtros compartidos entre el feed y el mapa
Al pasar del feed al mapa público, o al revés, SHALL mantenerse los mismos filtros (HU-41 CA-9).

#### Scenario: Del feed al mapa
- **GIVEN** un feed filtrado por Egipto y «arrecife»
- **WHEN** el buceador pasa al mapa público
- **THEN** el mapa tiene los mismos filtros aplicados

### Requirement: Encuadre y agrupación del mapa público
Al abrirse, y al aplicar un filtro con resultados, el mapa público SHALL encuadrarse para mostrar las inmersiones que cumplen. Las inmersiones cercanas SHALL agruparse indicando cuántas son, y SHALL poder distinguirse por título y autor para llegar a cada una. Al volver de una ficha, el mapa SHALL seguir en la misma zona y con el mismo zoom (HU-44 CA-6 a CA-8, CA-12).

#### Scenario: Vista inicial
- **WHEN** un buceador abre el mapa público
- **THEN** el encuadre permite ver dónde hay inmersiones

#### Scenario: Encuadrar los resultados
- **WHEN** el buceador filtra por México
- **THEN** el mapa se encuadra para mostrar las inmersiones de México

#### Scenario: Puntos juntos
- **GIVEN** varias inmersiones de distintos autores en el mismo sitio
- **WHEN** se ve el mapa
- **THEN** se agrupan con su número y, al abrir el grupo, se distinguen por título y autor

#### Scenario: Volver al mapa
- **GIVEN** un buceador que abre una ficha desde una zona ampliada
- **WHEN** vuelve
- **THEN** el mapa sigue en la misma zona y con el mismo zoom

### Requirement: Mapa público vacío, no disponible o sin ratón
Si no hay inmersiones que mostrar, el mapa público SHALL explicarlo. Si no carga, SHALL avisar con la opción de reintentarlo, y el feed MUST seguir funcionando. Quien usa el teclado o un lector de pantalla SHALL poder llegar a cada inmersión desde el mapa o, de forma equivalente, desde el feed (HU-44 CA-9 a CA-11).

#### Scenario: Sin puntos
- **WHEN** se abre el mapa público con unos filtros sin coincidencias
- **THEN** se explica que no hay ninguna inmersión que mostrar

#### Scenario: Mapa no disponible
- **WHEN** el mapa público no se carga
- **THEN** se ve un aviso con «Reintentar» y el acceso al feed sigue funcionando

#### Scenario: Sin ratón
- **WHEN** un buceador que usa solo el teclado está en el mapa público
- **THEN** puede llegar a cada inmersión desde los puntos o, con un acceso visible, desde el feed con los mismos filtros
