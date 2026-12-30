# Spec Delta

## ADDED Requirements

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

#### Scenario: Título en el mapa y al pasar del feed al mapa
- **GIVEN** un feed filtrado por Egipto y «arrecife»
- **WHEN** el buceador pasa al mapa público
- **THEN** el mapa tiene los mismos filtros aplicados y solo muestra los puntos que los cumplen
