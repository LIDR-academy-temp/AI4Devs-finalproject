# Spec Delta

## Purpose

Permite a un visitante crear su cuenta de ScubaLog con email y contraseña, elegir su nombre de usuario y su nombre visible, y conocer y aceptar el tratamiento de sus datos.

## ADDED Requirements

### Requirement: Registro con email y contraseña
Un visitante SHALL poder crear una cuenta con email, contraseña, nombre de usuario, nombre visible y la aceptación del tratamiento de datos, sin confirmar el email (RF-1, HU-01). Al terminar, el visitante SHALL quedar con la sesión iniciada en ese dispositivo.

#### Scenario: Registro correcto
- **GIVEN** un visitante cuyo email no tiene cuenta
- **WHEN** completa el registro con datos válidos, un nombre de usuario libre y la aceptación marcada
- **THEN** se crea su cuenta
- **AND** entra directamente en la aplicación, sin volver a identificarse ni confirmar el email

#### Scenario: Entrar después con los mismos datos
- **GIVEN** un buceador que se registró con email y contraseña y ha cerrado sesión
- **WHEN** inicia sesión con ese email y esa contraseña
- **THEN** entra en su cuenta

### Requirement: Un email, una cuenta
El sistema MUST NOT crear una segunda cuenta para un email que ya tiene una. Dos emails SHALL considerarse el mismo si solo se diferencian en mayúsculas o en espacios al principio o al final (HU-01 CA-3, CA-8).

#### Scenario: Email ya registrado
- **GIVEN** una cuenta con el email «ana@correo.com»
- **WHEN** alguien intenta registrarse con «ana@correo.com»
- **THEN** no se crea otra cuenta
- **AND** se le avisa de que el email ya tiene cuenta y se le ofrece ir al inicio de sesión

#### Scenario: Mismo email con otras mayúsculas y espacios
- **GIVEN** una cuenta con el email «ana@correo.com»
- **WHEN** alguien intenta registrarse con « Ana@Correo.com »
- **THEN** se trata como un email ya registrado y no se crea otra cuenta

### Requirement: Validación de los datos del registro
El sistema MUST rechazar el registro si falta algún dato, si el email no tiene un formato válido o si la contraseña tiene menos de 8 o más de 64 caracteres. SHALL indicar qué dato falla y por qué, y conservar lo ya escrito salvo la contraseña (HU-01 CA-5, CA-6, CA-7).

#### Scenario: Dato sin rellenar
- **WHEN** un visitante intenta registrarse dejando algún dato vacío
- **THEN** no se crea la cuenta
- **AND** se indica qué dato falta y se conservan los demás datos escritos, salvo la contraseña

#### Scenario: Email mal escrito
- **WHEN** un visitante intenta registrarse con «ana@» como email
- **THEN** no se crea la cuenta y se le pide que corrija el email

#### Scenario: Contraseña corta
- **WHEN** un visitante elige una contraseña de 7 caracteres
- **THEN** no se crea la cuenta y se le explica que debe tener de 8 a 64 caracteres

#### Scenario: Contraseña larga
- **WHEN** un visitante elige una contraseña de 65 caracteres
- **THEN** no se crea la cuenta y se le explica que debe tener de 8 a 64 caracteres

#### Scenario: Contraseña en los límites
- **WHEN** un visitante elige una contraseña de 8 o de 64 caracteres
- **THEN** se admite

#### Scenario: Comprobación en el servidor
- **WHEN** llega al servidor una petición de registro con datos no válidos, aunque la pantalla no la hubiera permitido
- **THEN** el servidor la rechaza sin crear la cuenta

### Requirement: Revisión del email antes de crear la cuenta
Antes de crear la cuenta, el sistema SHALL mostrar al visitante el email que ha escrito para que lo revise. El visitante SHALL poder corregirlo o confirmarlo (HU-01 CA-10).

#### Scenario: Confirmar el email
- **GIVEN** un visitante con el registro rellenado y un email de formato válido
- **WHEN** pide crear la cuenta
- **THEN** ve el email escrito y se le pide confirmarlo antes de crear la cuenta

#### Scenario: Corregir el email
- **GIVEN** un visitante que está revisando su email
- **WHEN** elige corregirlo
- **THEN** vuelve al registro con los datos que había escrito, salvo la contraseña, y la cuenta no se crea

### Requirement: Mostrar la contraseña
Mientras escribe la contraseña, el visitante SHALL poder mostrarla y volver a ocultarla. El sistema MUST NOT pedirle que la escriba dos veces (HU-01 CA-11).

#### Scenario: Mostrar y ocultar
- **GIVEN** un visitante que ha escrito su contraseña en el registro
- **WHEN** elige mostrarla y después ocultarla
- **THEN** primero la ve tal como la ha escrito y después vuelve a quedar oculta

### Requirement: Nombre de usuario único
Cada cuenta SHALL tener un nombre de usuario único sin distinguir mayúsculas, de 3 a 30 caracteres entre letras sin tilde, números, punto y guion bajo. El sistema MUST rechazar uno ocupado o fuera de esas reglas, explicar el motivo y avisar de que no se podrá cambiar (RF-4, HU-03).

#### Scenario: Nombre ocupado
- **GIVEN** un usuario con el nombre de usuario «marc»
- **WHEN** un visitante intenta registrarse con «marc» o con «Marc»
- **THEN** se le rechaza por estar ocupado y no puede terminar hasta elegir otro

#### Scenario: Se conserva como se escribió
- **WHEN** un visitante se registra con el nombre de usuario «Marc.Garcia»
- **THEN** su nombre de usuario se muestra como «Marc.Garcia»

#### Scenario: Formato no permitido
- **WHEN** un visitante elige un nombre de usuario con espacios, tildes, ñ, símbolos distintos de punto o guion bajo, o con menos de 3 o más de 30 caracteres
- **THEN** se le rechaza y se le explican las reglas

#### Scenario: Ocupado en el último momento
- **GIVEN** dos visitantes que eligen a la vez el mismo nombre de usuario libre
- **WHEN** uno termina el registro antes que el otro
- **THEN** el segundo recibe el aviso de nombre ocupado y conserva el resto de lo escrito, salvo la contraseña

#### Scenario: Aviso de permanencia
- **WHEN** un visitante está eligiendo su nombre de usuario
- **THEN** se le avisa de que no podrá cambiarlo después

### Requirement: Nombre visible
Cada cuenta SHALL tener un nombre visible de 1 a 50 caracteres, sin contar los espacios del principio y del final, que se eliminan. Varios usuarios SHALL poder tener el mismo nombre visible (RF-4, HU-03 CA-3, CA-8, CA-9).

#### Scenario: Nombre visible repetido
- **GIVEN** un usuario con el nombre visible «Marc García»
- **WHEN** un visitante se registra con el nombre visible «Marc García»
- **THEN** se admite

#### Scenario: Nombre visible vacío o largo
- **WHEN** un visitante deja el nombre visible vacío, solo con espacios o con más de 50 caracteres
- **THEN** no puede terminar el registro y se le explica el motivo

#### Scenario: Espacios sobrantes
- **WHEN** un visitante se registra con el nombre visible «  Marc García  »
- **THEN** su nombre visible queda como «Marc García»

### Requirement: Información y aceptación del tratamiento de datos
El registro SHALL mostrar en el idioma de la interfaz cómo se tratan los datos y exigir que se acepte, con la casilla sin marcar al principio (RNF-9, HU-04). Sin sesión, la información MUST verse solo dentro del registro. Con sesión SHALL poder releerse dentro de la aplicación.

#### Scenario: Leer la información al registrarse
- **GIVEN** un visitante en el registro, con la interfaz en español o en inglés
- **WHEN** abre la información sobre sus datos
- **THEN** la lee en ese idioma sin salir del registro ni perder lo que había escrito

#### Scenario: Aceptación sin marcar
- **WHEN** un visitante abre el registro
- **THEN** la aceptación aparece sin marcar

#### Scenario: Sin aceptar
- **GIVEN** un visitante que no ha marcado la aceptación
- **WHEN** intenta terminar el registro
- **THEN** no se crea la cuenta y se le indica que debe aceptarla

#### Scenario: Fuera del registro sin sesión
- **GIVEN** un visitante sin sesión
- **WHEN** intenta abrir la información sobre los datos desde fuera del registro
- **THEN** no la ve y se le lleva al inicio de sesión

#### Scenario: Releer con sesión
- **GIVEN** un buceador con sesión
- **WHEN** busca la información sobre sus datos
- **THEN** la encuentra dentro de la aplicación, en el idioma de la interfaz

### Requirement: Contraseña protegida
El sistema MUST guardar las contraseñas de forma que nadie, tampoco un administrador ni quien acceda a la base de datos, pueda conocerlas, y MUST NOT devolverlas en ninguna respuesta (RNF-7).

#### Scenario: Contraseña guardada
- **WHEN** se crea una cuenta con una contraseña
- **THEN** la contraseña no aparece en claro en la base de datos ni en ninguna respuesta del servidor
