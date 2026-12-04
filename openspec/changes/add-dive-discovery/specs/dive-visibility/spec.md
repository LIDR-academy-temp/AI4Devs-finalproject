# Spec Delta

## Purpose

Fija qué inmersiones puede ver cada persona en cualquier pantalla o ruta de ScubaLog, y cómo se ve la ficha de una inmersión ajena.

## ADDED Requirements

### Requirement: Quién puede ver una inmersión
Una inmersión SHALL poder verla su autor siempre. Cualquier otro usuario con sesión SHALL poder verla solo si es pública y cumple las demás condiciones de disponibilidad que fijen otras especificaciones. La regla MUST aplicarse igual en el feed, el mapa público, la lista de un usuario, la lista de países, la ficha y sus fotos (RF-29, RF-34 a RF-36, RNF-6).

#### Scenario: Pública de otro
- **WHEN** un buceador abre la ficha de una inmersión pública de otro
- **THEN** la ve

#### Scenario: Misma regla en todas partes
- **GIVEN** una inmersión privada de otro usuario
- **WHEN** un buceador recorre el feed, el mapa público, la lista de ese usuario y la lista de países
- **THEN** la inmersión no aparece en ninguno y no hace aparecer su país

### Requirement: Las privadas, como si no existieran
Una inmersión privada MUST NOT poder verse desde otra cuenta por ninguna vía, tampoco por su dirección directa ni siendo administrador, y sus fotos tampoco. Quien lo intente MUST obtener exactamente lo mismo que con una inmersión que no existe (RF-36, RNF-6, HU-46 CA-4 a CA-6, CA-8, CA-9).

#### Scenario: Con enlace directo
- **GIVEN** alguien con la dirección de una inmersión privada de otro
- **WHEN** la abre con su cuenta
- **THEN** ve la misma pantalla que con una inmersión que no existe, sin título, fotos ni país

#### Scenario: Tampoco el administrador
- **WHEN** un administrador intenta abrir una inmersión privada de otro, o sus fotos
- **THEN** no puede, igual que cualquier otro usuario

#### Scenario: Respuesta del servidor
- **WHEN** se pide al servidor una inmersión privada de otro y una inexistente
- **THEN** las dos respuestas son idénticas

### Requirement: Efecto inmediato
Un cambio que hace que una inmersión deje de poder verse MUST aplicarse en la siguiente acción de cualquier otra persona sobre ella (HU-46 CA-10).

#### Scenario: Pasa a privada
- **GIVEN** un buceador con la ficha de una inmersión pública de otro abierta
- **WHEN** el autor la pasa a privada y el buceador recarga la ficha, abre una foto o vuelve al feed
- **THEN** ya no puede verla

### Requirement: Ficha de una inmersión de otro
La ficha de una inmersión ajena SHALL mostrar lo mismo que la propia, incluidos los datos rellenados, los opcionales, el país, el punto en un mapa, las fotos con su visor y el vídeo diferido, con el formato del idioma, y además el nombre visible y el nombre de usuario de su autor, enlazados a sus inmersiones públicas. MUST NOT ofrecer editarla, eliminarla ni compartirla (RF-21, RF-27, RF-43, HU-45 CA-2 a CA-7, CA-11 a CA-14).

#### Scenario: Qué se ve
- **GIVEN** una inmersión pública de otro con hora, centro, compañero, notas, fotos y vídeo
- **WHEN** un buceador abre su ficha
- **THEN** ve todos esos datos, el país, el punto en un mapa, las fotos, el reproductor diferido y el nombre visible y el nombre de usuario del autor

#### Scenario: Fotos sin datos ocultos
- **WHEN** un buceador descarga una foto de la ficha de otro
- **THEN** el archivo no contiene dónde ni con qué aparato se hizo

#### Scenario: Sin editar, eliminar ni compartir
- **WHEN** un buceador abre la ficha de una inmersión de otro
- **THEN** no hay opciones para editarla, eliminarla ni compartirla

### Requirement: Abrir la ficha de otro y volver
La ficha de una inmersión ajena SHALL poder abrirse desde el feed, la lista de un usuario y el mapa público. Al volver, el buceador SHALL regresar a donde estaba, con sus filtros. Si la inmersión ha dejado de poder verse, SHALL indicarse que no está disponible (HU-45 CA-1, CA-9, CA-10).

#### Scenario: Desde dónde
- **WHEN** un buceador pulsa una inmersión de otro en el feed, en la lista de un usuario o en el mapa público
- **THEN** se abre su ficha

#### Scenario: Volver
- **GIVEN** un buceador que abrió la ficha desde el feed filtrado por Egipto
- **WHEN** vuelve atrás
- **THEN** regresa al feed, en el mismo punto y con el filtro de Egipto

#### Scenario: Ha dejado de estar disponible
- **GIVEN** una inmersión del feed que su autor ha pasado a privada o ha eliminado
- **WHEN** el buceador intenta abrirla
- **THEN** ve que la inmersión no está disponible
