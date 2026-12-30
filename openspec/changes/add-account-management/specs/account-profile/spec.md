# Spec Delta

## Purpose

Da al buceador una pantalla con los datos de su cuenta, donde puede consultar su email y su nombre de usuario y cambiar su nombre visible.

## ADDED Requirements

### Requirement: Pantalla Mi cuenta
Un buceador con sesión SHALL tener una pantalla Mi cuenta, a la que se llega desde cualquier pantalla de la aplicación, con su email, su nombre de usuario y su nombre visible. El nombre de usuario MUST NOT poder cambiarse (RF-61, HU-77 CA-3).

#### Scenario: Consultar los datos
- **GIVEN** un buceador con sesión
- **WHEN** abre Mi cuenta
- **THEN** ve su email, su nombre de usuario y su nombre visible

#### Scenario: Nombre de usuario fijo
- **GIVEN** un buceador en Mi cuenta
- **WHEN** quiere cambiar su nombre de usuario
- **THEN** no puede: se muestra sin opción de edición

#### Scenario: Cambio de nombre de usuario por otra vía
- **WHEN** llega al servidor una petición para cambiar el nombre de usuario
- **THEN** el servidor no lo cambia

### Requirement: Cambiar el nombre visible
Un buceador SHALL poder cambiar su nombre visible con las mismas reglas que en el registro: de 1 a 50 caracteres sin contar los espacios del principio y del final, que se eliminan, y sin necesidad de ser único. SHALL poder cancelar la edición. Si el nombre nuevo no es válido, MUST mantenerse el anterior (RF-61, HU-77).

#### Scenario: Cambio correcto
- **GIVEN** un buceador con sesión
- **WHEN** guarda un nombre visible nuevo válido
- **THEN** su cuenta muestra el nombre nuevo en toda la aplicación

#### Scenario: Nombre repetido
- **GIVEN** otra persona con el nombre visible «Marc García»
- **WHEN** el buceador guarda «Marc García» como su nombre visible
- **THEN** se admite

#### Scenario: Vacío
- **WHEN** un buceador intenta guardar su nombre visible vacío o solo con espacios
- **THEN** no se guarda, se mantiene el anterior y se le explica el motivo

#### Scenario: Demasiado largo
- **WHEN** un buceador intenta guardar un nombre visible de 51 caracteres
- **THEN** no se guarda y se le explica el límite

#### Scenario: Cancelar
- **GIVEN** un buceador que está editando su nombre visible
- **WHEN** cancela
- **THEN** se mantiene el anterior

#### Scenario: Espacios sobrantes
- **WHEN** un buceador guarda «  Marc García  » como nombre visible
- **THEN** su nombre visible queda como «Marc García»
