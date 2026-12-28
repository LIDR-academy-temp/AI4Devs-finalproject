# Spec Delta

## Purpose

Permite indicar dónde fue una inmersión marcando un punto en un mapa o buscando un lugar por su nombre, y le asigna un país o territorio: el que propone el servicio de mapas o el que elige el buceador.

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

### Requirement: País propuesto
Al elegir un lugar buscado, o al marcar o mover el punto, el sistema SHALL proponer el país o territorio de ISO 3166-1 que indique el servicio de mapas para ese lugar. Si no puede proponer ninguno, el país MUST NOT cambiar, y si estaba vacío SHALL pedirse al buceador que lo elija. Un fallo del servicio SHALL avisarse sin impedir elegir el país a mano ni perder lo escrito (RF-64, HU-80 CA-1 a CA-3, CA-6, CA-8).

#### Scenario: Punto en tierra
- **WHEN** un buceador marca un punto en Cadaqués
- **THEN** se le propone España antes de guardar

#### Scenario: Lugar buscado
- **WHEN** un buceador busca «Islas Medas» y elige el resultado
- **THEN** se le propone el país de ese lugar

#### Scenario: Sin propuesta
- **GIVEN** un formulario sin país
- **WHEN** el buceador marca un punto para el que el servicio de mapas no da ningún país, como mar adentro
- **THEN** no se propone ninguno y se le pide que lo elija

#### Scenario: Mover el punto a un lugar sin propuesta
- **GIVEN** una inmersión con un país ya elegido
- **WHEN** el buceador mueve el punto a un lugar para el que no hay propuesta
- **THEN** se mantiene el país que tenía

#### Scenario: Servicio no disponible
- **WHEN** falla el servicio que propone el país
- **THEN** se avisa, se puede elegir el país a mano y no se pierde lo escrito

### Requirement: El buceador elige o corrige el país
El buceador SHALL poder elegir el país de una lista con todos los países y territorios de ISO 3166-1, incluida la Antártida, en el idioma de la interfaz y en orden alfabético, y SHALL poder cambiar el propuesto. Se SHALL guardar el que figure al guardar (RF-64, HU-80 CA-4, CA-7).

#### Scenario: Corregir la propuesta
- **GIVEN** un punto cerca de una frontera para el que se propone Francia
- **WHEN** el buceador elige España en la lista y guarda
- **THEN** la inmersión queda en España

#### Scenario: Territorios y Antártida
- **WHEN** el buceador abre la lista de países
- **THEN** encuentra territorios como Bonaire o la Polinesia Francesa por su nombre, y la Antártida

#### Scenario: Lista en su idioma
- **WHEN** un buceador con la interfaz en inglés abre la lista
- **THEN** ve los países en inglés y en orden alfabético inglés

### Requirement: País obligatorio y válido
El sistema MUST NOT guardar una inmersión sin país ni con un código que no sea de ISO 3166-1. Sin país SHALL indicarse como cualquier otro campo obligatorio que falta (RF-10, RF-11, RF-64, HU-80 CA-5).

#### Scenario: Sin país
- **WHEN** el buceador intenta guardar una inmersión sin país
- **THEN** no se guarda y se indica que falta el país, junto a los demás campos que falten

#### Scenario: Código no válido
- **WHEN** llega al servidor una inmersión con un país que no es un código de ISO 3166-1
- **THEN** se rechaza y no se guarda

### Requirement: País visible en la ficha y en su idioma
La ficha SHALL mostrar el país. El nombre del país SHALL mostrarse en el idioma de la interfaz (RF-64, HU-80 CA-7).

#### Scenario: En la ficha y en su idioma
- **GIVEN** una inmersión en Alemania
- **WHEN** se abre la ficha con la interfaz en español y después en inglés
- **THEN** se ve «Alemania» y después «Germany»
