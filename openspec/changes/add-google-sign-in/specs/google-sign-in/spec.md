# Spec Delta

## Purpose

Permite registrarse e iniciar sesión en ScubaLog con una cuenta de Google y garantiza que un mismo email lleve siempre a la misma cuenta, se entre con contraseña o con Google.

## ADDED Requirements

### Requirement: Entrada con Google
Las pantallas de inicio de sesión y de registro SHALL ofrecer entrar con Google (RF-2). Elegirlo SHALL llevar a Google, que MUST permitir escoger con qué cuenta de Google se entra aunque ya se haya usado una en ese dispositivo (HU-06 CA-6).

#### Scenario: Ofrecer Google
- **WHEN** un visitante abre el inicio de sesión o el registro
- **THEN** ve la opción de entrar con Google

#### Scenario: Escoger la cuenta de Google
- **GIVEN** un dispositivo en el que ya se ha usado una cuenta de Google en la aplicación
- **WHEN** alguien elige entrar con Google después de cerrar sesión
- **THEN** Google le deja escoger con qué cuenta entra

### Requirement: Acceso con Google a una cuenta existente
Cuando el email de la cuenta de Google ya tiene cuenta en ScubaLog, el sistema SHALL iniciar sesión en esa cuenta, se eligiera Google desde el inicio de sesión o desde el registro, sin crear otra (RF-3, HU-02 CA-6, HU-06 CA-1, HU-07 CA-1).

#### Scenario: Cuenta creada con Google
- **GIVEN** un buceador que se registró con Google
- **WHEN** entra con la misma cuenta de Google
- **THEN** accede a su cuenta

#### Scenario: Cuenta creada con contraseña
- **GIVEN** un buceador registrado con email y contraseña
- **WHEN** entra con la cuenta de Google de ese mismo email
- **THEN** accede a su cuenta, con sus datos y nombres, sin registrarse de nuevo

#### Scenario: Registrarse con un email que ya tiene cuenta
- **GIVEN** un email que ya tiene cuenta
- **WHEN** alguien elige registrarse con la cuenta de Google de ese email
- **THEN** no se crea otra cuenta y entra directamente en la existente

#### Scenario: Mayúsculas en el email de Google
- **GIVEN** una cuenta con el email «ana@correo.com»
- **WHEN** se entra con una cuenta de Google cuyo email es «Ana@Correo.com»
- **THEN** se accede a esa cuenta

### Requirement: Completar el registro con Google
Cuando el email de la cuenta de Google no tiene cuenta, el sistema SHALL llevar a un paso para elegir nombre de usuario y nombre visible y aceptar la información sobre los datos, con las mismas reglas que el registro con email. La cuenta MUST crearse sin contraseña y solo al terminar ese paso (RF-2, RF-4, RNF-9, HU-02, HU-06 CA-2).

#### Scenario: Registro correcto
- **GIVEN** un visitante con una cuenta de Google cuyo email no está registrado
- **WHEN** elige su cuenta de Google y completa el paso con un nombre de usuario libre, un nombre visible válido y la aceptación marcada
- **THEN** se crea su cuenta sin contraseña y entra directamente en la aplicación

#### Scenario: Desde el inicio de sesión sin cuenta
- **GIVEN** un visitante sin cuenta
- **WHEN** elige iniciar sesión con Google
- **THEN** pasa al paso de elegir sus nombres

#### Scenario: Nombre visible sugerido
- **GIVEN** un visitante que vuelve de Google
- **WHEN** ve el paso de elegir nombres
- **THEN** el nombre visible aparece rellenado con su nombre de Google y lo puede cambiar

#### Scenario: Nombre de Google que no cumple las reglas
- **GIVEN** un visitante cuyo nombre de Google tiene más de 50 caracteres
- **WHEN** intenta terminar el paso sin cambiarlo
- **THEN** no puede continuar y se le explica el motivo

#### Scenario: Mismas reglas que el registro con email
- **WHEN** un visitante en el paso de Google elige un nombre de usuario ocupado o con un formato no permitido, deja vacío el nombre visible o no marca la aceptación
- **THEN** se rechaza igual que en el registro con email y conserva lo demás que ha escrito

#### Scenario: Email que ya no se puede cambiar
- **WHEN** un visitante está en el paso de Google
- **THEN** ve el email de su cuenta de Google, con el que se creará la cuenta, y no puede cambiarlo

### Requirement: Registro con Google a medias
Si el visitante abandona el paso de elegir nombres, el sistema MUST NOT crear ninguna cuenta. Lo que se trajo de Google MUST dejar de guardarse como mucho 30 minutos después, y al volver con Google SHALL empezar ese paso de nuevo (HU-02 CA-3).

#### Scenario: Abandona y vuelve
- **GIVEN** un visitante que eligió su cuenta de Google y cerró la aplicación antes de elegir el nombre de usuario
- **WHEN** vuelve a elegir Google más tarde
- **THEN** no tiene cuenta y empieza otra vez el paso de elegir nombres

#### Scenario: Paso caducado
- **GIVEN** un visitante que dejó abierto el paso de elegir nombres más de 30 minutos
- **WHEN** intenta terminarlo
- **THEN** no se crea la cuenta y se le pide volver a elegir Google

#### Scenario: El email se registra mientras tanto
- **GIVEN** un visitante en el paso de Google cuyo email se registra con contraseña desde otro dispositivo
- **WHEN** termina el paso
- **THEN** no se crea otra cuenta y entra en la existente, como en cualquier primera entrada con Google en una cuenta con contraseña

### Requirement: Anulación de la contraseña la primera vez
La primera vez que se entra con Google en una cuenta que tiene contraseña, el sistema MUST anular esa contraseña y cerrar las demás sesiones de la cuenta, y SHALL avisar de que se puede crear otra por email. En las entradas posteriores con Google MUST NOT anularse ninguna contraseña (RF-3, HU-07 CA-4, CA-7).

#### Scenario: Primera entrada con Google
- **GIVEN** una cuenta creada con email y contraseña en la que nunca se ha entrado con Google, con una sesión abierta en otro dispositivo
- **WHEN** se entra por primera vez con la cuenta de Google de ese email
- **THEN** la contraseña deja de servir para entrar
- **AND** la sesión del otro dispositivo se cierra
- **AND** quien acaba de entrar ve un aviso de que la contraseña se ha anulado y de que puede crear otra por email

#### Scenario: Contraseña creada después
- **GIVEN** un buceador que, después de entrar con Google, ha creado una contraseña nueva
- **WHEN** vuelve a entrar con Google
- **THEN** su contraseña sigue sirviendo y sus otras sesiones siguen abiertas

### Requirement: La cuenta se identifica por el email verificado
El sistema SHALL identificar la cuenta solo por el email que Google da por verificado, sin distinguir mayúsculas. Una cuenta de Google con un email distinto MUST tratarse como un registro nuevo y MUST NOT dar acceso a otra cuenta. Sin email verificado MUST NOT entrarse ni crearse ninguna cuenta (RF-3, HU-07 CA-5).

#### Scenario: Emails distintos
- **GIVEN** un buceador con una cuenta con el email «ana@correo.com»
- **WHEN** entra con una cuenta de Google con el email «ana.buceo@gmail.com»
- **THEN** no accede a la cuenta de «ana@correo.com» y pasa al paso de completar el registro

#### Scenario: Registro con email de una cuenta creada con Google
- **GIVEN** un buceador registrado con Google
- **WHEN** alguien intenta registrarse con email y contraseña usando ese email
- **THEN** no se crea una segunda cuenta

#### Scenario: Cuenta de Google sin email verificado
- **WHEN** se vuelve de Google con una cuenta cuyo email Google no da por verificado
- **THEN** no se entra en ninguna cuenta ni se crea ninguna, y se ofrece usar el email y la contraseña

### Requirement: Inicio de sesión con email en cuentas sin contraseña
Una cuenta sin contraseña MUST NOT poder entrar con email y contraseña. El intento SHALL contar como un acceso fallido normal, con el mismo mensaje, sin revelar que la cuenta existe ni que no tiene contraseña.

#### Scenario: Cuenta creada con Google
- **GIVEN** una cuenta creada con Google, sin contraseña
- **WHEN** alguien intenta entrar con su email y cualquier contraseña
- **THEN** no entra y ve el mismo mensaje que con un email sin cuenta

### Requirement: Recordatorio de Google en el error de acceso
Cuando no se puede entrar con email y contraseña porque los datos no son correctos, el mensaje SHALL recordar siempre que, si se usa Google, se puede entrar con Google o crear una contraseña (HU-05 CA-8).

#### Scenario: Datos incorrectos
- **WHEN** un visitante no puede entrar con email y contraseña porque los datos no son correctos
- **THEN** el mensaje, igual exista o no el email, recuerda que puede entrar con Google o crear una contraseña

### Requirement: Cancelación en Google
Si el visitante cancela en Google o no concede el acceso, el sistema SHALL devolverlo a la pantalla desde la que eligió Google, sin cuenta creada ni sesión iniciada, y con la opción de reintentarlo o usar el email (HU-02 CA-4, HU-06 CA-3).

#### Scenario: Cancela desde el registro
- **GIVEN** un visitante que eligió Google desde el registro
- **WHEN** cancela en Google
- **THEN** vuelve al registro sin cuenta creada y puede reintentarlo o registrarse con email

#### Scenario: Cancela desde el inicio de sesión
- **GIVEN** un visitante que eligió Google desde el inicio de sesión
- **WHEN** cancela en Google
- **THEN** vuelve al inicio de sesión sin haber entrado

### Requirement: Google no disponible
Si Google no responde o la vuelta desde Google no se puede completar, el sistema SHALL mostrar un aviso comprensible y ofrecer el email: registrarse con él, o entrar con la contraseña y, si no se tiene, crearla por email (HU-02 CA-5, HU-06 CA-4).

#### Scenario: Falla durante el registro
- **GIVEN** un visitante que elige registrarse con Google
- **WHEN** Google no está disponible
- **THEN** ve un aviso comprensible y puede registrarse con email

#### Scenario: Falla durante el inicio de sesión
- **GIVEN** un buceador que intenta entrar con Google
- **WHEN** Google no está disponible
- **THEN** ve un aviso comprensible que le ofrece entrar con su contraseña y le recuerda que, si no tiene, puede crear una por email

#### Scenario: Vuelta no válida
- **WHEN** alguien llega a la vuelta de Google sin haber empezado el flujo en ese navegador, o con datos alterados
- **THEN** no se entra en ninguna cuenta ni se crea ninguna, y ve el mismo aviso

### Requirement: Destino tras entrar con Google
Tras entrar o registrarse con Google, el sistema SHALL llevar al visitante a la pantalla que intentaba abrir, con las mismas reglas de destino seguro que el inicio de sesión con email.

#### Scenario: Visitante que intentó abrir una pantalla
- **GIVEN** un visitante al que se llevó al inicio de sesión al intentar abrir una pantalla de la aplicación
- **WHEN** entra con Google, o se registra con Google completando el paso de nombres
- **THEN** llega a esa pantalla
