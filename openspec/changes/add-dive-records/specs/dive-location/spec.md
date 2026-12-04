# Spec Delta

## Purpose

Permite indicar dónde fue una inmersión marcando un punto en un mapa o buscando un lugar por su nombre, y le asigna automáticamente el país o territorio de ese punto.

## ADDED Requirements

### Requirement: Un punto por inmersión
La ubicación de una inmersión SHALL ser un único punto, en cualquier lugar del mundo: mar, lago, cantera o cualquier otro. El buceador SHALL poder marcarlo directamente en el mapa y moverlo después (RF-13, HU-16).

#### Scenario: Marcar directamente
- **WHEN** un buceador marca un punto en el mapa sin buscar
- **THEN** ese punto queda como ubicación

#### Scenario: Ajustar el punto
- **GIVEN** una inmersión con un punto marcado
- **WHEN** el buceador lo mueve
- **THEN** la ubicación pasa a ser el nuevo punto y sigue habiendo uno solo

#### Scenario: Cualquier lugar
- **WHEN** un buceador marca un punto en un lago de interior
- **THEN** se admite

#### Scenario: Sin punto
- **WHEN** un buceador intenta guardar sin haber marcado ningún punto
- **THEN** no se guarda y se indica que falta la ubicación

### Requirement: Sin cambios por accidente
Desplazar el mapa o hacer zoom, también con gestos táctiles, MUST NOT mover el punto. El punto solo SHALL cambiar cuando el buceador lo marca, lo mueve o elige un resultado de búsqueda (HU-16 CA-5, HU-17 CA-7).

#### Scenario: Desplazar en el móvil
- **GIVEN** un buceador con un punto marcado en el móvil
- **WHEN** desplaza el mapa o hace zoom
- **THEN** el punto no se mueve

#### Scenario: Escribir otra búsqueda
- **GIVEN** una inmersión con un punto marcado
- **WHEN** el buceador escribe otra búsqueda sin elegir ningún resultado
- **THEN** el punto se mantiene

### Requirement: Ubicación con el teclado
El buceador SHALL poder situar el punto usando solo el teclado (RNF-10, HU-16 CA-7).

#### Scenario: Solo teclado
- **GIVEN** un buceador que usa solo el teclado
- **WHEN** desplaza el mapa con las teclas y pide marcar el punto
- **THEN** el punto queda situado donde ha elegido y se anuncia que se ha marcado

### Requirement: Buscar un lugar por su nombre
El buceador SHALL poder buscar un lugar por su nombre y elegir entre los resultados, cada uno con su región y su país para distinguirlo. Al elegir uno, el mapa SHALL centrarse en él con un punto propuesto que se puede ajustar. El texto buscado MUST NOT guardarse ni rellenar ningún dato (RF-13, HU-17).

#### Scenario: Buscar y centrar
- **WHEN** un buceador busca «Islas Medas» y elige el resultado
- **THEN** el mapa se centra en ese lugar con un punto ya propuesto allí

#### Scenario: Ajustar tras buscar
- **GIVEN** un mapa centrado en el lugar buscado con el punto propuesto
- **WHEN** el buceador mueve el punto y guarda
- **THEN** se guarda el punto ajustado

#### Scenario: Lugares con el mismo nombre
- **WHEN** una búsqueda coincide con varios lugares de nombre igual o parecido
- **THEN** cada resultado indica su región y su país, y el buceador elige uno

#### Scenario: Sin resultados
- **WHEN** una búsqueda no tiene coincidencias
- **THEN** se avisa y el buceador puede probar otro nombre o marcar el punto a mano

#### Scenario: El nombre buscado no se guarda
- **GIVEN** un buceador que ha situado el punto buscando «Islas Medas»
- **WHEN** guarda
- **THEN** se guarda el punto, y el texto buscado no rellena el título ni ningún otro dato

### Requirement: Mapa o búsqueda no disponibles
Si el mapa no carga o la búsqueda falla, el sistema SHALL avisar y permitir reintentarlo sin perder lo escrito. Si falla solo la búsqueda, el buceador SHALL poder marcar el punto a mano. Al editar sin mapa, los demás cambios MUST poder guardarse conservando la ubicación (HU-16 CA-6, CA-8, HU-17 CA-6).

#### Scenario: El mapa no carga
- **WHEN** el mapa no carga mientras un buceador registra una inmersión
- **THEN** ve un aviso, puede reintentarlo y no pierde el resto de lo escrito

#### Scenario: La búsqueda falla
- **WHEN** la búsqueda de lugares falla
- **THEN** se avisa y el buceador puede marcar el punto a mano

#### Scenario: Editar sin mapa
- **GIVEN** una inmersión guardada con su punto y un mapa que no carga
- **WHEN** el buceador cambia otros datos y guarda
- **THEN** los cambios se guardan y la ubicación se mantiene

### Requirement: País asignado automáticamente
El sistema SHALL asignar a cada inmersión el país o territorio de su punto según ISO 3166-1, calculado en el servidor. En el mar, el de la costa más cercana. Los territorios alejados de su país, como Bonaire o la Polinesia Francesa, SHALL asignarse con su propio código, y las regiones integradas, como Canarias, al país. Un punto en la Antártida o junto a ella SHALL asignarse a la Antártida (RF-14, HU-18).

#### Scenario: Punto en tierra
- **WHEN** se guarda una inmersión con un punto en Cadaqués
- **THEN** queda asignada a España

#### Scenario: Punto en el mar
- **WHEN** se guarda una inmersión con un punto en el Mediterráneo a 20 km de la costa de Mallorca y a más de la de cualquier otro país
- **THEN** queda asignada a España

#### Scenario: Territorio alejado
- **WHEN** se guarda una inmersión con un punto en Bonaire o en la Polinesia Francesa
- **THEN** queda asignada a ese territorio, no a los Países Bajos ni a Francia

#### Scenario: Región integrada
- **WHEN** se guarda una inmersión con un punto en Tenerife
- **THEN** queda asignada a España

#### Scenario: Antártida
- **WHEN** se guarda una inmersión con un punto en la Antártida o en el mar junto a ella
- **THEN** se admite y la zona que se muestra es «Antártida»

### Requirement: El país no se elige
El buceador MUST NOT poder elegir ni cambiar el país: solo SHALL cambiar cuando cambia el punto. El servidor MUST ignorar cualquier país enviado y calcularlo siempre a partir del punto (RF-14, HU-18 CA-3, CA-6).

#### Scenario: Intento de cambiarlo
- **WHEN** un buceador registrando o editando quiere cambiar el país
- **THEN** no puede: no hay opción para ello

#### Scenario: País enviado al servidor
- **WHEN** llega al servidor una inmersión con un país distinto del de su punto
- **THEN** se guarda con el país que corresponde al punto

#### Scenario: Cambio de punto
- **GIVEN** una inmersión guardada en España
- **WHEN** su punto se mueve a Portugal y se guarda
- **THEN** el país pasa a ser Portugal

### Requirement: País visible antes de guardar y en la ficha
Al marcar o mover el punto, el buceador SHALL ver qué país se asignará antes de guardar. La ficha SHALL mostrar el país. El nombre del país SHALL mostrarse en el idioma de la interfaz (HU-18 CA-4, CA-5, CA-7).

#### Scenario: Antes de guardar
- **WHEN** un buceador marca o mueve el punto
- **THEN** ve qué país se asignará, sin haber guardado

#### Scenario: En la ficha y en su idioma
- **GIVEN** una inmersión asignada a Alemania
- **WHEN** se abre la ficha con la interfaz en español y después en inglés
- **THEN** se ve «Alemania» y después «Germany»

### Requirement: Sin país no se guarda
Si no se puede determinar el país, el sistema MUST NOT guardar la inmersión. SHALL avisar y permitir reintentarlo sin perder lo escrito (HU-18 CA-9).

#### Scenario: Fallo al averiguar el país
- **GIVEN** un fallo al calcular el país
- **WHEN** el buceador intenta guardar
- **THEN** no se guarda, se le avisa y puede reintentarlo sin perder lo escrito
