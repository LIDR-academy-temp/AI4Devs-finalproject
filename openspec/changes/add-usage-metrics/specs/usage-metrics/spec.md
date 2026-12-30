# Spec Delta

## Purpose

Fija qué eventos clave del MVP se cuentan y cómo, de forma que cada uno cuente una sola vez, no estorbe a quien usa la aplicación y no guarde datos personales.

## ADDED Requirements

### Requirement: Registros completados por método
El sistema SHALL contar un registro completado, por email o por Google, cada vez que se crea una cuenta. MUST NOT contar los registros abandonados o con error, el registro con Google que no llega a elegir los nombres, iniciar sesión ni entrar con Google en una cuenta que ya existe. Quien se registra de nuevo tras darse de baja SHALL contar como un registro nuevo (RF-3, RF-4, RF-59, HU-72 CA-1 a CA-7).

#### Scenario: Con email y con Google
- **WHEN** una persona completa el registro con email y otra completa el registro con Google eligiendo sus nombres
- **THEN** se cuenta un registro por email y uno por Google en la semana en curso

#### Scenario: Google sin terminar
- **WHEN** una persona entra con Google por primera vez y abandona antes de elegir sus nombres
- **THEN** no se cuenta ningún registro

#### Scenario: Cuenta ya existente
- **GIVEN** un buceador registrado con email
- **WHEN** entra por primera vez con Google con ese mismo email, y después inicia sesión con email
- **THEN** no se cuenta ningún registro

#### Scenario: Volver a registrarse
- **WHEN** una persona que se dio de baja se registra otra vez
- **THEN** se cuenta como un registro nuevo

### Requirement: Inmersiones creadas por visibilidad
El sistema SHALL contar cada inmersión creada como pública o como privada, según la visibilidad con que se crea. Editarla, cambiar su visibilidad, ocultarla o eliminarla MUST NOT cambiar el recuento, y una inmersión que no llega a guardarse MUST NOT contarse (RF-59, RF-60, HU-73 CA-1 a CA-5, CA-7).

#### Scenario: Pública y privada
- **WHEN** un buceador crea una inmersión pública y otra privada
- **THEN** se cuenta una creada pública y una creada privada

#### Scenario: La visibilidad al crearla
- **GIVEN** una inmersión creada pública
- **WHEN** su autor la edita, la pasa a privada y el administrador la elimina
- **THEN** sigue contada una vez como creada pública

#### Scenario: Sin guardar no cuenta
- **WHEN** un buceador cancela el formulario o lo envía con datos que faltan
- **THEN** no se cuenta ninguna inmersión

### Requirement: Pulsaciones de compartir por red
El sistema SHALL contar cada pulsación de compartir, por WhatsApp o por Facebook, que se permite, aunque después no se envíe ni se publique nada. MUST NOT contarse si se impide compartir ni al abrir un enlace compartido, y MUST NOT registrarse a quién se envía ni si se publica (RF-59, HU-74, HU-53 CA-8, HU-54 CA-7).

#### Scenario: Cada pulsación
- **WHEN** un buceador pulsa compartir por WhatsApp, cancela, y vuelve a pulsar compartir por WhatsApp y después en Facebook
- **THEN** se cuentan dos para WhatsApp y una para Facebook

#### Scenario: Si no llega a compartirse
- **GIVEN** una inmersión que acaba de pasar a privada con la ficha abierta
- **WHEN** el autor pulsa compartir y se le impide
- **THEN** no se cuenta

#### Scenario: Abrir el enlace no cuenta
- **WHEN** una persona abre un enlace compartido, con o sin sesión
- **THEN** no se cuenta ninguna pulsación de compartir

### Requirement: Registros iniciados desde una vista previa
El sistema SHALL contar un registro iniciado desde una vista previa cuando un visitante pulsa «Crear cuenta» en la vista previa de una inmersión disponible, aunque no llegue a enviar nada, como máximo una vez por visita. MUST NOT contarse al pulsar «Iniciar sesión», al solo mirar, al pulsar desde el aviso de «inmersión no disponible» ni con sesión iniciada (RF-59, HU-75 CA-1 a CA-8, HU-58 CA-10).

#### Scenario: Pulsar para registrarse
- **WHEN** un visitante pulsa «Crear cuenta» en una vista previa y cierra sin enviar nada
- **THEN** se cuenta un registro iniciado desde una vista previa

#### Scenario: Una vez por visita
- **WHEN** un visitante pulsa «Crear cuenta», vuelve a la vista previa y la pulsa otra vez, en la misma visita
- **THEN** se cuenta una sola vez

#### Scenario: No cuentan
- **WHEN** un visitante pulsa «Iniciar sesión» en la vista previa, otro se marcha sin pulsar nada y otro pulsa «Crear cuenta» en un aviso de «inmersión no disponible»
- **THEN** no se cuenta ningún registro iniciado desde una vista previa

### Requirement: Registros completados desde una vista previa
Un registro que se completa, con email o con Google, en la misma visita en que se inició desde una vista previa SHALL contarse además como completado desde una vista previa. MUST NOT contarse si se registra por otro camino, si termina en otra visita o si resulta que ya tenía cuenta (RF-59, HU-75 CA-6, CA-9, CA-11, CA-12).

#### Scenario: Completado desde la vista previa
- **WHEN** un visitante pulsa «Crear cuenta» en una vista previa y completa el registro con Google
- **THEN** se cuenta un registro por Google, un iniciado desde una vista previa y un completado desde una vista previa

#### Scenario: Ya tenía cuenta
- **WHEN** un visitante pulsa «Crear cuenta» en una vista previa, elige Google y resulta que ya tenía cuenta
- **THEN** se cuenta como iniciado desde una vista previa, pero no como completado ni como registro por Google

#### Scenario: Termina en otra visita
- **GIVEN** un visitante que inició el registro desde una vista previa y lo abandonó
- **WHEN** otro día se registra sin pasar por ninguna vista previa
- **THEN** se cuenta un registro, pero no como completado desde una vista previa

### Requirement: Cada evento una sola vez
Cada registro, inmersión creada o registro desde una vista previa MUST contarse una sola vez, aunque se pulse varias veces o se reintente el envío (HU-72 CA-8, HU-73 CA-6, HU-75 CA-4).

#### Scenario: Reintento de una inmersión
- **WHEN** el formulario de nueva inmersión se envía dos veces con la misma clave de idempotencia
- **THEN** se crea una inmersión y se cuenta una vez

#### Scenario: Doble envío del registro
- **WHEN** el formulario de registro se envía dos veces seguidas con los mismos datos
- **THEN** se crea una cuenta y se cuenta un registro

### Requirement: Contar no estorba
Si falla el recuento, la acción que lo provoca MUST completarse con normalidad, sin ningún aviso ni retraso perceptible para quien la hace (HU-72 CA-9, HU-73 CA-10, HU-74 CA-8, HU-75 CA-10).

#### Scenario: Fallo al contar
- **GIVEN** que el recuento falla
- **WHEN** una persona se registra desde una vista previa, crea una inmersión y pulsa compartir
- **THEN** su cuenta se crea y llega a la ficha, la inmersión se guarda y se abre la red social, sin ningún aviso

### Requirement: Sin datos personales ni terceros
Lo que se guarda para la medición MUST limitarse a totales por semana y evento, sin nombres, emails, identificadores de usuarios o inmersiones ni contenido. Ningún evento MUST enviarse a un servicio externo de analítica. Las acciones de los administradores SHALL contar como las de cualquiera (RF-52, RF-59, RF-60, RNF-6, HU-73 CA-9, HU-76 CA-9, CA-10, CA-12).

#### Scenario: Qué se guarda
- **WHEN** se revisa lo que guarda la medición tras varios registros, inmersiones privadas y pulsaciones de compartir
- **THEN** solo hay semanas, nombres de evento y totales

#### Scenario: Sin analítica de terceros
- **WHEN** una persona se registra, crea una inmersión y pulsa compartir
- **THEN** el navegador no hace ninguna petición a un servicio de analítica

#### Scenario: Todos cuentan
- **WHEN** un administrador crea una inmersión pública
- **THEN** se cuenta como cualquier otra
