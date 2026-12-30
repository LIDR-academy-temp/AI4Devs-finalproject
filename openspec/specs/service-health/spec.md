# service-health Specification

## Purpose

Permite saber si el servidor de ScubaLog está en marcha y puede usar su base de datos, sin exponer información interna ni datos de usuarios.

## Requirements

### Requirement: Estado del servidor
El servidor SHALL ofrecer una comprobación de estado, accesible sin sesión, que indique si está en marcha y si puede usar la base de datos.

#### Scenario: Todo disponible
- **WHEN** se consulta el estado con la base de datos disponible
- **THEN** la respuesta indica que el servicio está disponible y que la base de datos responde

#### Scenario: Base de datos no disponible
- **WHEN** se consulta el estado y la base de datos no responde
- **THEN** la respuesta indica un fallo del servicio y señala la base de datos
- **AND** llega en un tiempo acotado, sin que el servidor se detenga

#### Scenario: Recuperación
- **GIVEN** un servidor que informaba de que la base de datos no respondía
- **WHEN** la base de datos vuelve a estar disponible y se consulta el estado
- **THEN** la respuesta indica que el servicio está disponible, sin reiniciar el servidor

### Requirement: Sin información interna
La comprobación de estado MUST NOT revelar direcciones, credenciales, versiones ni mensajes de error internos.

#### Scenario: Fallo de la base de datos
- **WHEN** se consulta el estado y la conexión con la base de datos falla
- **THEN** la respuesta solo contiene el estado del servicio y el de la base de datos
