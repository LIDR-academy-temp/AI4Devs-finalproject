# Spec Delta

## Purpose

Fija quién es administrador, cómo se asigna el rol y quién puede usar las funciones de administración.

## ADDED Requirements

### Requirement: El rol se gestiona fuera de la aplicación
El rol de administrador SHALL asignarlo y retirarlo el equipo fuera de la aplicación. Desde la aplicación MUST NOT poder darse ni quitarse a nadie, tampoco a uno mismo. Toda cuenta nueva, con email o con Google, SHALL ser de buceador (RF-62, HU-60 CA-6, CA-7).

#### Scenario: Registro nuevo
- **WHEN** una persona completa el registro con email o con Google
- **THEN** su cuenta es de buceador

#### Scenario: Sin gestión del rol en la aplicación
- **WHEN** un administrador busca en la aplicación cómo dar o quitar el rol, o se envía al servidor una petición para cambiarlo
- **THEN** no hay ninguna opción y ninguna petición lo cambia

#### Scenario: Lo asigna el equipo
- **WHEN** el equipo asigna el rol a una cuenta con la herramienta del servidor
- **THEN** esa cuenta pasa a ser de administrador

### Requirement: Solo el administrador accede a la administración
Las funciones de administración SHALL estar disponibles solo para los administradores. Quien no lo es MUST NOT verlas y, si abre la dirección de una pantalla de administración, SHALL ver «página no encontrada» sin ningún dato. Sin sesión SHALL pedirse iniciar sesión (RF-7, RF-48, HU-60 CA-1 a CA-4).

#### Scenario: El administrador accede
- **WHEN** un administrador con sesión usa la aplicación
- **THEN** tiene en la cabecera el acceso a «Administración»

#### Scenario: Un buceador no
- **WHEN** un buceador sin rol de administrador usa la aplicación
- **THEN** no ve ninguna función de administración

#### Scenario: Dirección directa
- **WHEN** un buceador abre directamente `/admin/users`
- **THEN** ve «página no encontrada», igual que con una dirección que no existe

#### Scenario: Visitante
- **WHEN** una persona sin sesión abre una pantalla de administración
- **THEN** se le pide iniciar sesión

### Requirement: Acciones de administración protegidas
Ocultar, volver a mostrar, eliminar como moderación, bloquear, desbloquear y consultar los listados de administración MUST NOT realizarse por ninguna vía para quien no es administrador. El servidor SHALL responderle como a una ruta que no existe (RF-48, HU-60 CA-5, HU-65 CA-13, HU-78 CA-14).

#### Scenario: Petición directa al servidor
- **WHEN** un buceador envía al servidor una petición para ocultar una inmersión, bloquear a un usuario o listar los usuarios
- **THEN** no se realiza y recibe la misma respuesta que con una ruta inexistente

### Requirement: Retirar el rol tiene efecto inmediato
Si se retira el rol a un administrador con sesión, su siguiente acción de administración MUST NOT realizarse y SHALL dejar de ver las funciones de administración, sin cerrar su sesión (HU-60 CA-8).

#### Scenario: Se le retira el rol
- **GIVEN** un administrador con la pantalla de usuarios abierta al que el equipo retira el rol
- **WHEN** pulsa bloquear a un usuario
- **THEN** no se realiza, deja de ver «Administración» y sigue con su sesión como buceador

### Requirement: El administrador también es buceador
Un administrador SHALL poder usar la aplicación como cualquier buceador: registrar y gestionar sus inmersiones, dar «me gusta», guardar favoritas y darse de baja, aunque sea el único administrador. Sus «me gusta» y favoritas SHALL contar igual que los de cualquiera (RF-9, RF-48, HU-60 CA-9, HU-47 CA-12, HU-49 CA-11, HU-12 CA-11).

#### Scenario: Me gusta y favorita
- **WHEN** un administrador da «me gusta» a una inmersión pública de otro desde su ficha y la guarda como favorita
- **THEN** el número sube en uno y queda en sus favoritas, como con cualquier buceador

#### Scenario: Baja del único administrador
- **GIVEN** el único administrador
- **WHEN** pide la baja y la confirma
- **THEN** su cuenta se elimina como la de cualquier usuario
