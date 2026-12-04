# Spec Delta

## Purpose

Permite al equipo consultar los totales semanales de los eventos medidos para evaluar el MVP, sin exponerlos en la aplicación.

## ADDED Requirements

### Requirement: Semanas de lunes a domingo en UTC
Cada evento SHALL asignarse a la semana, de lunes a domingo, en que ocurre según la hora UTC, la misma para todos (RF-60, HU-76 CA-5).

#### Scenario: Cambio de semana
- **WHEN** ocurre un evento el domingo a las 23:30 UTC y otro el lunes siguiente a las 00:30 UTC
- **THEN** el primero cuenta en una semana y el segundo en la siguiente, sea cual sea la zona horaria de quien los hace

### Requirement: Totales por semana con su desglose
Para cada semana, los totales SHALL mostrar los registros por método, las inmersiones creadas por visibilidad con el porcentaje de públicas, las pulsaciones de compartir por red y los registros iniciados y completados desde una vista previa (RF-59, RF-60, PRD §9.2, HU-76 CA-1, CA-2, HU-73 CA-8).

#### Scenario: Desglose
- **GIVEN** una semana con 3 registros por email, 1 por Google, 6 inmersiones públicas, 2 privadas, 4 pulsaciones en WhatsApp, 1 en Facebook, 2 registros iniciados desde una vista previa y 1 completado
- **WHEN** se consultan los totales
- **THEN** aparecen esas cifras y un 75 % de inmersiones públicas

### Requirement: Todo el histórico, con ceros y la semana en curso
La consulta SHALL incluir todas las semanas desde la primera con actividad hasta la actual, las semanas sin actividad con ceros, y la semana en curso distinguida de las completas (HU-76 CA-6 a CA-8).

#### Scenario: Semanas sin actividad
- **GIVEN** actividad en la primera y la tercera semana desde que la aplicación está en uso
- **WHEN** se consultan los totales en la cuarta
- **THEN** aparecen las cuatro semanas, la segunda con ceros y la cuarta marcada como en curso

### Requirement: Los totales se mantienen
Los totales de las semanas pasadas MUST NOT cambiar porque se den de baja cuentas o se eliminen u oculten inmersiones (RF-60, HU-76 CA-11, HU-73 CA-7).

#### Scenario: Las bajas no restan
- **GIVEN** una semana pasada con 4 registros y 5 inmersiones creadas
- **WHEN** dos de esas personas se dan de baja y se eliminan sus inmersiones
- **THEN** esa semana sigue con 4 registros y 5 inmersiones creadas

### Requirement: Solo el equipo, sin pantalla
Los totales SHALL consultarlos el equipo con una herramienta del servidor. MUST NOT existir ninguna pantalla ni ruta de la aplicación que los muestre o devuelva, tampoco para un administrador (RF-60, HU-76 CA-3, CA-4).

#### Scenario: Sin pantalla
- **WHEN** un administrador recorre la aplicación, o alguien prueba rutas de la API
- **THEN** no encuentra los totales en ninguna

#### Scenario: Consulta del equipo
- **WHEN** el equipo ejecuta la herramienta de totales con acceso a la base de datos
- **THEN** obtiene la tabla de semanas con su desglose
