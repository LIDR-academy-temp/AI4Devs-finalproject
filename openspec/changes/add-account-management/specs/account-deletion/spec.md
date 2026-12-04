# Spec Delta

## Purpose

Permite a un buceador darse de baja y borrar su cuenta y todos sus datos, como exige el RGPD, con una confirmación y una nueva identificación previas.

## ADDED Requirements

### Requirement: Pedir la baja con un aviso claro
Un buceador con sesión SHALL poder pedir la baja desde Mi cuenta. Antes de confirmar, el sistema SHALL explicarle qué se borra, que no se puede deshacer y que lo ya enviado por WhatsApp o Facebook puede seguir viéndose en esos mensajes. Si cancela, MUST NOT borrarse nada (RF-9, HU-12 CA-2, CA-3).

#### Scenario: Aviso
- **GIVEN** un buceador con sesión
- **WHEN** pide la baja
- **THEN** ve qué se borra, que no se puede deshacer y que lo enviado por WhatsApp o Facebook puede seguir viéndose

#### Scenario: Cancelación
- **GIVEN** un buceador ante la confirmación de la baja
- **WHEN** la cancela
- **THEN** no se borra nada y sigue con su sesión

### Requirement: Nueva identificación antes de confirmar
Para confirmar la baja, el buceador MUST volver a identificarse: con su contraseña si la tiene, o pasando otra vez por Google con la cuenta de su email si no la tiene. La identificación MUST servir solo para esa sesión y durante 5 minutos (HU-12 CA-4).

#### Scenario: Cuenta con contraseña
- **GIVEN** un buceador con contraseña que ha pedido la baja
- **WHEN** escribe su contraseña correcta
- **THEN** puede confirmar la baja

#### Scenario: Contraseña equivocada
- **GIVEN** un buceador con contraseña que ha pedido la baja
- **WHEN** escribe una contraseña equivocada
- **THEN** no puede confirmar la baja, se le indica que la contraseña no es correcta y cuenta como intento fallido sobre su email

#### Scenario: Cuenta sin contraseña
- **GIVEN** un buceador registrado solo con Google que ha pedido la baja
- **WHEN** vuelve a pasar por Google con la cuenta de su email
- **THEN** regresa a la confirmación y puede confirmar la baja

#### Scenario: Otra cuenta de Google
- **GIVEN** un buceador sin contraseña que ha pedido la baja
- **WHEN** pasa por Google con una cuenta de otro email
- **THEN** no puede confirmar la baja, no cambia de cuenta ni se toca ninguna otra, y se le indica que use la cuenta de Google de su email

#### Scenario: Identificación caducada
- **GIVEN** un buceador que se identificó para la baja hace más de 5 minutos
- **WHEN** intenta confirmarla
- **THEN** se le pide identificarse de nuevo

#### Scenario: Baja sin identificarse
- **WHEN** llega al servidor una petición de baja sin una identificación reciente en esa sesión
- **THEN** el servidor la rechaza y no borra nada

### Requirement: Borrado completo de la cuenta
Al confirmar la baja, el sistema MUST borrar la cuenta y todos los datos asociados al usuario, y cerrar todas sus sesiones. El borrado MUST hacerse entero o no hacerse: si falla, la cuenta queda intacta, se avisa y se puede reintentar (RF-9, RNF-9, HU-12 CA-1, CA-7, CA-13). Cada especificación que añada datos de un usuario SHALL incluirlos en este borrado.

#### Scenario: Baja confirmada
- **GIVEN** un buceador identificado para la baja, con sesión en varios dispositivos
- **WHEN** confirma la baja
- **THEN** su cuenta y sus datos dejan de existir
- **AND** todas sus sesiones se cierran

#### Scenario: Fallo durante el borrado
- **GIVEN** un buceador que ha confirmado la baja
- **WHEN** el borrado no se puede completar
- **THEN** no queda una cuenta a medio borrar, se le avisa y puede reintentarlo

### Requirement: Final de la baja
Al terminar la baja, el buceador SHALL ver una confirmación y llegar a la pantalla de acceso (HU-12 CA-12).

#### Scenario: Baja completada
- **GIVEN** un buceador que ha confirmado la baja
- **WHEN** el borrado termina
- **THEN** ve la confirmación y está en la pantalla de acceso, sin sesión

### Requirement: Email y nombre de usuario liberados
Tras la baja, el email y el nombre de usuario de la cuenta SHALL quedar libres. Registrarse de nuevo con ese email MUST dar una cuenta nueva y vacía (HU-12 CA-8, CA-9).

#### Scenario: Volver a registrarse
- **GIVEN** una persona que se dio de baja
- **WHEN** se registra con el mismo email, con contraseña o con Google
- **THEN** obtiene una cuenta nueva y vacía, sin nada de la anterior

#### Scenario: Nombre liberado
- **GIVEN** el nombre de usuario de una cuenta dada de baja
- **WHEN** otra persona intenta elegirlo
- **THEN** está disponible
