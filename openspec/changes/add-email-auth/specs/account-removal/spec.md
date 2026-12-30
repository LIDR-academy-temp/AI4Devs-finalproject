# Spec Delta

## Purpose

Permite que un usuario pida el borrado de su cuenta y que el equipo lo ejecute borrando todos sus datos, mientras no exista la baja desde la aplicación.

## ADDED Requirements

### Requirement: Cómo pedir el borrado
La información sobre el tratamiento de datos SHALL indicar la dirección de contacto a la que se puede pedir el borrado de la cuenta y de todos sus datos, tanto dentro del registro como desde la aplicación con sesión (RF-65, RNF-9, HU-81 CA-1).

#### Scenario: En el registro
- **WHEN** un visitante abre la información sobre los datos durante el registro
- **THEN** ve la dirección de contacto para pedir el borrado

#### Scenario: Con sesión
- **WHEN** un buceador abre la información sobre los datos desde la aplicación
- **THEN** ve la misma dirección de contacto

### Requirement: El equipo borra la cuenta y todos sus datos
El equipo SHALL poder borrar una cuenta a partir de su email con un comando que pide confirmación. El borrado MUST eliminar la cuenta, sus sesiones, los datos de intentos fallidos de su email y todos los datos asociados que definan otras especificaciones, que SHALL incluirlos en este borrado (RF-65, HU-81 CA-2).

#### Scenario: Se borra todo
- **GIVEN** una cuenta con dos sesiones abiertas
- **WHEN** el equipo la borra con su email y confirma
- **THEN** la cuenta ya no existe, las dos sesiones dejan de funcionar y no queda ningún dato asociado a su email

#### Scenario: Sin confirmar
- **WHEN** el equipo ejecuta el borrado y no confirma
- **THEN** no se borra nada

#### Scenario: Email sin cuenta
- **WHEN** el equipo pide borrar un email que no tiene cuenta
- **THEN** se le indica que no existe y no se borra ninguna otra cuenta

### Requirement: Todo o nada
Si el borrado falla en cualquier punto, la cuenta y todos sus datos MUST quedar intactos y SHALL poder volver a intentarse (RF-65, HU-81 CA-3).

#### Scenario: Fallo a medias
- **GIVEN** un fallo al borrar una parte de los datos de una cuenta
- **WHEN** el equipo ejecuta el borrado
- **THEN** la cuenta sigue existiendo con todos sus datos, se le avisa y puede repetirlo

### Requirement: Volver a registrarse
Tras borrar una cuenta, el mismo email y el mismo nombre de usuario SHALL quedar libres para un registro nuevo, que da una cuenta vacía (RF-65, HU-81 CA-4).

#### Scenario: Mismo email y mismo nombre
- **GIVEN** una cuenta borrada
- **WHEN** alguien se registra con su email y su nombre de usuario
- **THEN** se crea una cuenta nueva sin ningún dato de la anterior
