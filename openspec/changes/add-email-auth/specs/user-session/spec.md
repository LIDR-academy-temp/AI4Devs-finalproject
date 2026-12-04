# Spec Delta

## Purpose

Gobierna cómo un buceador inicia y cierra sesión con su email y su contraseña, cómo se frenan los intentos repetidos y cuándo caduca una sesión por inactividad.

## ADDED Requirements

### Requirement: Inicio de sesión con email
Un buceador registrado SHALL poder iniciar sesión con su email y su contraseña. El email SHALL compararse sin distinguir mayúsculas ni espacios al principio o al final (RF-5, HU-05 CA-1, CA-6).

#### Scenario: Acceso correcto
- **GIVEN** un buceador registrado con «ana@correo.com»
- **WHEN** introduce ese email y su contraseña correcta
- **THEN** entra en la aplicación con su cuenta

#### Scenario: Mayúsculas en el email
- **GIVEN** un buceador registrado con «ana@correo.com»
- **WHEN** introduce «ANA@correo.com» y su contraseña correcta
- **THEN** entra en la aplicación

### Requirement: Error de acceso sin revelar cuentas
Si el email no tiene cuenta o la contraseña no es correcta, el sistema MUST rechazar el acceso con el mismo mensaje en los dos casos y sin revelar de ninguna otra forma si el email existe (HU-05 CA-2).

#### Scenario: Email sin cuenta o contraseña equivocada
- **WHEN** un visitante introduce un email sin cuenta, o un email con cuenta y una contraseña equivocada
- **THEN** no entra y ve el mismo mensaje en ambos casos

### Requirement: Datos de acceso vacíos
El sistema MUST indicar qué falta cuando se intenta entrar sin email o sin contraseña, sin intentar el acceso (HU-05 CA-3).

#### Scenario: Falta la contraseña
- **WHEN** un visitante intenta entrar con el email escrito y la contraseña vacía
- **THEN** se le indica que falta la contraseña y no cuenta como intento fallido

### Requirement: Espera tras intentos fallidos
Tras 5 intentos fallidos seguidos sobre un mismo email, el sistema MUST rechazar los intentos sobre ese email durante 15 minutos, aunque la contraseña sea correcta, y avisar de la espera. Un acceso correcto SHALL reiniciar el recuento (HU-05 CA-4). Se aplica igual exista o no el email.

#### Scenario: Quinto intento fallido
- **GIVEN** un email con 5 intentos fallidos seguidos
- **WHEN** se vuelve a intentar entrar con ese email antes de 15 minutos, incluso con la contraseña correcta
- **THEN** no se entra y se avisa de que hay que esperar

#### Scenario: Pasada la espera
- **GIVEN** un email que quedó en espera hace más de 15 minutos
- **WHEN** se intenta entrar con la contraseña correcta
- **THEN** se entra

#### Scenario: Acceso correcto antes del límite
- **GIVEN** un email con 4 intentos fallidos seguidos
- **WHEN** se entra con la contraseña correcta y después se falla una vez
- **THEN** el recuento empieza de nuevo y no hay espera

#### Scenario: Email sin cuenta
- **GIVEN** un email sin cuenta con 5 intentos fallidos seguidos
- **WHEN** se vuelve a intentar con él
- **THEN** se muestra el mismo aviso de espera que para un email con cuenta

### Requirement: Mostrar la contraseña al entrar
En el inicio de sesión, el visitante SHALL poder mostrar la contraseña que escribe y volver a ocultarla (HU-05 CA-7).

#### Scenario: Mostrar y ocultar
- **GIVEN** un visitante que ha escrito su contraseña en el inicio de sesión
- **WHEN** elige mostrarla y después ocultarla
- **THEN** primero la ve tal como la ha escrito y después vuelve a quedar oculta

### Requirement: Acceso con la sesión ya abierta
Un buceador con sesión que abre la pantalla de inicio de sesión o la de registro SHALL ser llevado directamente a la aplicación (HU-05 CA-9).

#### Scenario: Abrir el acceso con sesión
- **GIVEN** un buceador con la sesión abierta
- **WHEN** abre la pantalla de inicio de sesión o la de registro
- **THEN** se le lleva a la aplicación

### Requirement: Cierre de sesión
Un buceador SHALL poder cerrar sesión desde cualquier pantalla de la aplicación. Cerrar sesión MUST invalidar en el servidor la sesión de ese dispositivo y solo esa (RF-5, HU-08).

#### Scenario: Cierre correcto
- **GIVEN** un buceador con sesión
- **WHEN** cierra sesión
- **THEN** deja de estar identificado y llega al inicio de sesión

#### Scenario: Botón atrás
- **GIVEN** un buceador que acaba de cerrar sesión
- **WHEN** usa el botón atrás del navegador
- **THEN** no ve contenido de su cuenta

#### Scenario: Solo este dispositivo
- **GIVEN** un buceador con sesión en dos dispositivos
- **WHEN** cierra sesión en uno
- **THEN** la sesión del otro sigue abierta

#### Scenario: Sesión ya caducada
- **GIVEN** un buceador cuya sesión ha caducado
- **WHEN** elige cerrar sesión
- **THEN** llega al inicio de sesión sin ver ningún error

#### Scenario: Varias pestañas
- **GIVEN** un buceador con la aplicación abierta en dos pestañas del mismo navegador
- **WHEN** cierra sesión en una y hace una acción en la otra
- **THEN** la acción no se realiza y se le pide iniciar sesión

### Requirement: Caducidad por inactividad
Una sesión MUST caducar cuando pasan 2 horas sin actividad del buceador en ese dispositivo. Mientras haya actividad, SHALL seguir abierta sin límite de duración total, también si se cierra el navegador y se vuelve antes de 2 horas (RF-5, HU-79).

#### Scenario: Caduca tras 2 horas sin actividad
- **GIVEN** un buceador sin actividad durante más de 2 horas
- **WHEN** intenta hacer algo
- **THEN** la acción no se realiza y se le pide iniciar sesión

#### Scenario: Sigue abierta en uso
- **GIVEN** un buceador que entró hace más de 2 horas y nunca ha estado 2 horas seguidas sin actividad
- **WHEN** hace una acción
- **THEN** sigue dentro

#### Scenario: Cerrar el navegador y volver
- **GIVEN** un buceador que cierra el navegador con la sesión abierta
- **WHEN** vuelve a abrir la aplicación antes de 2 horas
- **THEN** sigue dentro

#### Scenario: Dispositivos independientes
- **GIVEN** un buceador con sesión en dos dispositivos
- **WHEN** usa solo uno durante más de 2 horas
- **THEN** la sesión del otro caduca y la del que usa sigue abierta

### Requirement: Qué cuenta como actividad
Navegar por la aplicación, hacer una acción y escribir o pulsar en sus pantallas SHALL contar como actividad. Tener la aplicación abierta sin tocarla MUST NOT contar, ni alargar la sesión por sí solo (HU-79 CA-3).

#### Scenario: Escribiendo en un formulario
- **GIVEN** un buceador que lleva más de 2 horas escribiendo en un formulario sin enviarlo y sin pausas de 2 horas
- **WHEN** lo envía
- **THEN** su sesión sigue abierta

#### Scenario: Aplicación abierta sin tocarla
- **GIVEN** un buceador con la aplicación abierta en una pantalla sin tocarla durante más de 2 horas
- **WHEN** intenta hacer algo
- **THEN** se le pide iniciar sesión
