# Spec Delta

## Purpose

Permite a un buceador recuperar el acceso si olvida su contraseña, o crear una si entró con Google, mediante un enlace que recibe en su correo.

## ADDED Requirements

### Requirement: Pedir el enlace
Cualquiera SHALL poder pedir, sin sesión y desde el inicio de sesión, un enlace para poner contraseña indicando un email (RF-6). Si el email tiene cuenta, con contraseña o sin ella, el sistema SHALL enviar el enlace a ese email. La respuesta MUST ser la misma, y tardar lo mismo, exista o no la cuenta (HU-09 CA-1, CA-3, CA-9).

#### Scenario: Email con cuenta
- **GIVEN** un buceador registrado con email
- **WHEN** pide recuperar su contraseña
- **THEN** recibe en su correo un enlace para crear una nueva
- **AND** ve un mensaje que le indica que revise su correo

#### Scenario: Email sin cuenta
- **GIVEN** un email que no está registrado
- **WHEN** alguien pide recuperar la contraseña con él
- **THEN** no se envía ningún correo y ve el mismo mensaje que con un email registrado

#### Scenario: Cuenta sin contraseña
- **GIVEN** un buceador registrado solo con Google
- **WHEN** pide el enlace con su email
- **THEN** recibe en su correo un enlace para crear una contraseña

#### Scenario: Email mal escrito
- **WHEN** alguien pide el enlace con un email vacío o sin formato válido
- **THEN** se le pide que lo corrija y no se envía nada

### Requirement: Correo en inglés
El correo con el enlace MUST estar en inglés, sea cual sea el idioma de la interfaz de quien lo pide (RF-6, HU-09 CA-11).

#### Scenario: Interfaz en español
- **GIVEN** un usuario con la interfaz en español
- **WHEN** pide el enlace
- **THEN** recibe el correo en inglés

### Requirement: Validez del enlace
Un enlace MUST servir una sola vez y caducar 1 hora después de pedirlo. Pedir otro MUST invalidar los anteriores de esa cuenta. Un enlace que no sirve MUST NOT permitir cambiar la contraseña y SHALL ofrecer pedir otro (HU-09 CA-4, CA-5).

#### Scenario: Enlace caducado
- **GIVEN** un enlace pedido hace más de 1 hora
- **WHEN** se abre
- **THEN** no permite cambiar la contraseña y ofrece pedir otro

#### Scenario: Enlace ya usado
- **GIVEN** un enlace con el que ya se cambió la contraseña
- **WHEN** se vuelve a abrir
- **THEN** no permite cambiar la contraseña y ofrece pedir otro

#### Scenario: Varias peticiones
- **GIVEN** un buceador que ha pedido dos enlaces
- **WHEN** abre el primero
- **THEN** ya no sirve: solo vale el último

#### Scenario: Enlace alterado
- **WHEN** alguien abre la pantalla de contraseña nueva con un enlace inventado o modificado
- **THEN** no permite cambiar ninguna contraseña y ofrece pedir otro enlace

### Requirement: Elegir la contraseña nueva
Con un enlace válido se SHALL poder elegir una contraseña de 8 a 64 caracteres, con opción de mostrarla y ocultarla. La contraseña anterior, si la había, MUST dejar de servir (RF-6, HU-09 CA-2, CA-6, CA-10).

#### Scenario: Cambio correcto
- **GIVEN** un buceador con un enlace válido
- **WHEN** elige una contraseña nueva válida
- **THEN** puede entrar con ella y la anterior deja de servir
- **AND** se le lleva al inicio de sesión con un aviso de que la contraseña se ha cambiado

#### Scenario: Longitud no válida
- **GIVEN** un buceador con un enlace válido
- **WHEN** elige una contraseña de menos de 8 o de más de 64 caracteres
- **THEN** no se cambia, el enlace sigue sirviendo y se le explica que debe tener de 8 a 64 caracteres

#### Scenario: Mostrar la contraseña
- **GIVEN** un usuario escribiendo su contraseña nueva
- **WHEN** elige mostrarla y después ocultarla
- **THEN** primero la ve tal como la ha escrito y después vuelve a quedar oculta

#### Scenario: Crear contraseña en una cuenta de Google
- **GIVEN** un buceador registrado solo con Google
- **WHEN** crea una contraseña con el enlace
- **THEN** puede entrar tanto con Google como con su email y esa contraseña

### Requirement: Efectos del cambio de contraseña
Al cambiar la contraseña con el enlace, el sistema MUST cerrar todas las sesiones abiertas de la cuenta y anular la espera por intentos fallidos sobre ese email (HU-09 CA-7, HU-05 CA-4).

#### Scenario: Sesiones abiertas
- **GIVEN** un buceador con sesión en otros dispositivos
- **WHEN** cambia la contraseña con el enlace
- **THEN** esas sesiones se cierran

#### Scenario: Espera anulada
- **GIVEN** un email en espera por 5 intentos fallidos
- **WHEN** se cambia su contraseña con el enlace
- **THEN** se puede entrar enseguida con la contraseña nueva

### Requirement: Accesos a la recuperación
El sistema SHALL ofrecer la recuperación desde el inicio de sesión, desde el aviso de email ya registrado del registro, desde el aviso de espera por intentos fallidos y desde los avisos de Google que mencionan crear una contraseña (HU-01 CA-4, HU-05 CA-4, CA-8, HU-06 CA-4, HU-07 CA-4).

#### Scenario: Desde el inicio de sesión
- **WHEN** un visitante está en el inicio de sesión
- **THEN** ve la opción de recuperar o crear su contraseña

#### Scenario: Email ya registrado
- **GIVEN** un visitante cuyo registro se ha rechazado porque el email ya tiene cuenta
- **WHEN** ve el aviso
- **THEN** se le ofrece iniciar sesión o recuperar la contraseña

#### Scenario: Espera por intentos fallidos
- **GIVEN** un email en espera por intentos fallidos
- **WHEN** se ve el aviso de espera
- **THEN** se ofrece recuperar la contraseña

#### Scenario: Contraseña anulada al entrar con Google
- **GIVEN** un buceador que ve el aviso de que su contraseña se ha anulado al entrar con Google
- **WHEN** quiere crear otra
- **THEN** el aviso le lleva a pedir el enlace
