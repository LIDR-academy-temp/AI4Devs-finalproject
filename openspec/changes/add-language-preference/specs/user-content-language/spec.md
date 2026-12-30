# Spec Delta

## Purpose

Garantiza que lo que escriben los usuarios se lee tal como lo escribieron, sea cual sea el idioma de la interfaz.

## ADDED Requirements

### Requirement: El contenido de los usuarios no se traduce
Los títulos, las notas, el centro de buceo, el compañero y los nombres visibles SHALL mostrarse tal como los escribió su autor, en cualquier idioma de la interfaz y sin cambiar al cambiarlo, mientras los rótulos de la aplicación que los rodean aparecen en el idioma elegido (RF-55, RF-58, HU-71 CA-1 a CA-3, CA-5, HU-69 CA-11).

#### Scenario: Título y notas en otro idioma
- **GIVEN** una inmersión titulada «Mur de corall» con notas en catalán
- **WHEN** un buceador con la interfaz en inglés abre su ficha
- **THEN** ve el título y las notas tal como se escribieron, y los rótulos «Notes», «Depth» y demás en inglés

#### Scenario: Al cambiar de idioma
- **WHEN** el buceador cambia la interfaz a español
- **THEN** el título, las notas, el centro, el compañero y el nombre visible del autor no cambian

### Requirement: Igual en todas partes y en cualquier escritura
Un texto escrito por un usuario SHALL verse igual en el feed, la ficha, el mapa, las favoritas, la administración, la vista previa compartida y el mensaje compartido, con sus acentos, emojis u otros alfabetos, y las notas SHALL conservar sus saltos de línea (RF-58, HU-71 CA-4, CA-6, CA-8, HU-56 CA-5).

#### Scenario: En todas partes
- **GIVEN** una inmersión pública titulada «Ñandú 🐠 ダイビング»
- **WHEN** aparece en el feed, la ficha, el mapa, las favoritas y la vista previa compartida
- **THEN** el título es el mismo en todos y se ve completo

#### Scenario: Saltos de línea
- **GIVEN** unas notas con tres párrafos
- **WHEN** se abre la ficha
- **THEN** se ven los tres párrafos separados

### Requirement: Buscar en lo que escribió el autor
El filtro por texto del título SHALL buscar en el título tal como lo escribió su autor, sin traducirlo, sea cual sea el idioma de la interfaz (RF-32, RF-58, HU-71 CA-7).

#### Scenario: Buscar por título
- **GIVEN** una inmersión titulada «Cueva azul» y un buceador con la interfaz en inglés
- **WHEN** busca «blue cave» y después «cueva»
- **THEN** no aparece con la primera búsqueda y sí con la segunda
