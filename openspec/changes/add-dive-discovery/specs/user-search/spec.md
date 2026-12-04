# Spec Delta

## Purpose

Permite encontrar a otros buceadores por su nombre y ver sus inmersiones públicas, mostrando de cada persona solo sus nombres.

## ADDED Requirements

### Requirement: Buscar usuarios por su nombre
Un buceador con sesión SHALL poder buscar usuarios por una parte de su nombre de usuario o de su nombre visible, sin distinguir mayúsculas ni acentos. Cada resultado SHALL mostrar el nombre de usuario y el nombre visible, y MUST NOT incluir el email ni ningún otro dato de la cuenta (RF-34, HU-42 CA-1 a CA-4, CA-11).

#### Scenario: Por nombre de usuario
- **GIVEN** un usuario con el nombre de usuario «marcbucea»
- **WHEN** se busca «marc»
- **THEN** aparece

#### Scenario: Por nombre visible
- **GIVEN** un usuario con el nombre visible «Marc García»
- **WHEN** se busca «garc»
- **THEN** aparece

#### Scenario: Mayúsculas y acentos
- **GIVEN** un usuario con el nombre visible «Martí»
- **WHEN** se busca «MARTI»
- **THEN** aparece

#### Scenario: Solo los nombres
- **WHEN** se muestran los resultados de una búsqueda
- **THEN** cada uno enseña su nombre de usuario y su nombre visible, y la respuesta del servidor no incluye el email ni otros datos de la cuenta

### Requirement: Quién aparece en la búsqueda
La búsqueda SHALL incluir a los usuarios aunque no tengan inmersiones públicas. MUST NOT incluir al propio buceador ni a usuarios dados de baja (RF-34, HU-42 CA-7, CA-9, CA-10).

#### Scenario: Sin inmersiones públicas
- **GIVEN** un usuario que no tiene ninguna inmersión pública
- **WHEN** alguien lo busca
- **THEN** aparece igualmente

#### Scenario: Uno mismo
- **WHEN** un buceador busca un texto que coincide con su propio nombre
- **THEN** no aparece en los resultados

#### Scenario: Usuario dado de baja
- **GIVEN** un usuario que se ha dado de baja
- **WHEN** alguien lo busca
- **THEN** no aparece

### Requirement: Texto mínimo, orden y carga de resultados
La búsqueda MUST NOT listar usuarios con menos de 2 caracteres, sin contar los espacios de los extremos, y SHALL pedir al menos 2. Los resultados SHALL ordenarse poniendo primero a quien tiene exactamente ese nombre de usuario, y después al resto por orden alfabético del nombre visible. Se SHALL cargar por partes hasta llegar a todos, y sin coincidencias SHALL avisarse (HU-42 CA-5, CA-6, CA-12, CA-13).

#### Scenario: Texto mínimo
- **WHEN** un buceador no ha escrito nada o solo un carácter
- **THEN** no se listan usuarios y se le pide al menos 2 caracteres

#### Scenario: Orden de los resultados
- **GIVEN** los usuarios «marc» (nombre visible «Zoe Marc»), «marcbucea» («Ana Pi») y «bmarc» («Bea Sol»)
- **WHEN** se busca «Marc»
- **THEN** aparecen en el orden «marc», «marcbucea» y «bmarc»

#### Scenario: Muchos resultados
- **GIVEN** un texto que coincide con 80 usuarios
- **WHEN** se busca
- **THEN** se van cargando y se puede llegar a todos

#### Scenario: Sin resultados
- **WHEN** se busca un texto que no coincide con nadie
- **THEN** se avisa de que no hay resultados

### Requirement: Inmersiones públicas de un usuario
Al elegir un usuario, en la búsqueda o pulsando el nombre del autor en el feed o en una ficha, el buceador SHALL ver sus dos nombres y la lista de sus inmersiones públicas que puede ver, por fecha de inmersión de la más reciente a la más antigua, cargada por partes. MUST NOT aparecer sus privadas (RF-34, RF-36, HU-43 CA-1, CA-2, CA-4, CA-5, CA-8).

#### Scenario: Sus públicas
- **GIVEN** un usuario con tres inmersiones públicas y dos privadas
- **WHEN** otro buceador abre su lista
- **THEN** ve sus dos nombres y sus tres públicas por fecha, y no las privadas

#### Scenario: Desde el autor
- **WHEN** un buceador pulsa el nombre del autor en el feed o en la ficha de otro
- **THEN** llega a la lista de las inmersiones públicas de ese autor

### Requirement: Usuario sin inmersiones o no disponible
Si el usuario no tiene inmersiones públicas visibles, su lista SHALL explicarlo. Si el usuario no existe o se ha dado de baja, SHALL indicarse que no está disponible (HU-43 CA-6, CA-7).

#### Scenario: Sin inmersiones públicas
- **WHEN** se abre la lista de un usuario sin ninguna inmersión pública
- **THEN** se ve un mensaje que lo explica

#### Scenario: Ya no disponible
- **GIVEN** un usuario que se ha dado de baja
- **WHEN** alguien intenta abrir su lista con una dirección guardada
- **THEN** ve que el usuario no está disponible
