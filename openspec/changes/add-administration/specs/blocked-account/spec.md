# Spec Delta

## Purpose

Fija qué le pasa a un usuario bloqueado: pierde la sesión, no puede entrar por ninguna vía y sabe por qué y a quién dirigirse.

## ADDED Requirements

### Requirement: Un bloqueado no puede entrar
Un usuario bloqueado MUST NOT poder iniciar sesión por ninguna vía, ni con email ni con Google, tampoco tras cambiar su contraseña. Si introduce sus datos correctos o se identifica con Google, SHALL ver que su cuenta está bloqueada. Con una contraseña incorrecta SHALL ver el mensaje general de datos incorrectos (RF-3, RF-8, HU-11 CA-1, CA-3, HU-05 CA-5, HU-06 CA-5, HU-07 CA-6, HU-09 CA-8, HU-66 CA-4).

#### Scenario: Con email
- **WHEN** un usuario bloqueado inicia sesión con su email y su contraseña correcta
- **THEN** no entra y ve que su cuenta está bloqueada

#### Scenario: Con Google
- **WHEN** un usuario bloqueado entra con Google
- **THEN** no entra y ve que su cuenta está bloqueada

#### Scenario: Contraseña equivocada
- **WHEN** un usuario bloqueado introduce una contraseña incorrecta
- **THEN** ve el mensaje general de datos incorrectos, no el de bloqueo

#### Scenario: Tras cambiar la contraseña
- **GIVEN** un usuario bloqueado que restablece su contraseña con el enlace de recuperación
- **WHEN** intenta entrar con la nueva
- **THEN** sigue sin poder entrar y ve que su cuenta está bloqueada

### Requirement: Se cierra su sesión en todos sus dispositivos
Si un usuario tiene sesión cuando se le bloquea, su siguiente acción en cualquier dispositivo MUST NOT realizarse, su sesión SHALL cerrarse y SHALL ver que su cuenta está bloqueada (RF-8, HU-11 CA-2, HU-66 CA-2, CA-3).

#### Scenario: Sesión abierta en dos dispositivos
- **GIVEN** un usuario con sesión en el móvil y en el ordenador
- **WHEN** se le bloquea y después intenta guardar una inmersión en el móvil y abrir el feed en el ordenador
- **THEN** no se guarda nada, en los dos dispositivos se cierra la sesión y ve el aviso de cuenta bloqueada

### Requirement: Aviso de cuenta bloqueada
El aviso de cuenta bloqueada SHALL indicar cómo contactar con el equipo, también para pedir el borrado de sus datos. Un usuario bloqueado MUST NOT poder darse de baja desde la aplicación ni crear otra cuenta con el mismo email (RF-3, RF-9, HU-11 CA-4, CA-6, CA-7).

#### Scenario: Cómo reclamar
- **WHEN** un usuario bloqueado ve el aviso
- **THEN** ve la dirección de correo del equipo para reclamar o pedir el borrado de sus datos

#### Scenario: Registro nuevo
- **WHEN** un usuario bloqueado intenta registrarse otra vez con el mismo email, con email o con Google
- **THEN** no se crea una cuenta nueva

#### Scenario: Baja no disponible
- **WHEN** se envía al servidor la baja con la sesión de un usuario que acaba de ser bloqueado
- **THEN** no se realiza

### Requirement: Enlace compartido siendo un bloqueado
Un usuario bloqueado sin sesión que abre el enlace de una inmersión disponible SHALL ver la vista previa como cualquier visitante y, al intentar identificarse, el aviso de cuenta bloqueada, sin llegar a la ficha (RF-8, HU-11 CA-8, HU-58 CA-8).

#### Scenario: Desde una vista previa
- **GIVEN** un usuario bloqueado sin sesión en la vista previa de una inmersión
- **WHEN** pulsa «Iniciar sesión» e introduce sus datos correctos
- **THEN** ve el aviso de cuenta bloqueada y no llega a la ficha
