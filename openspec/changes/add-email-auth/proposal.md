# Proposal

## Why

ScubaLog no tiene usuarios todavía: sin cuenta y sin sesión no se puede construir nada de lo demás (inmersiones, permisos, administración). Este cambio es el primer bloque de la épica **E1 — Cuenta y acceso**. Permite crear una cuenta con email y contraseña, entrar, salir y proteger el contenido, sin depender de ningún servicio externo.

**Cubre:** épica E1, historias **HU-01, HU-03, HU-04, HU-05, HU-08, HU-10, HU-79 y HU-81**, y los requisitos **RF-1, RF-4, RF-5, RF-7, RF-65** y **RNF-7, RNF-9** (en parte, ver "Fuera de este cambio"). Cubre el flujo de éxito **C-1** del MVP.

Es el único cambio de E1 en el **MVP**. `add-google-sign-in` y `add-account-management` quedan para la **fase 2**.

## What Changes

- **Registro con email y contraseña** (HU-01): email sin verificar, contraseña de 8 a 64 caracteres con opción de mostrarla, revisión del email antes de crear la cuenta y entrada directa tras el registro. Si el email ya tiene cuenta, no se crea otra y se ofrece iniciar sesión.
- **Nombre de usuario y nombre visible** (HU-03): el nombre de usuario es único sin distinguir mayúsculas, de 3 a 30 caracteres entre letras sin tilde, números, punto y guion bajo, y se avisa de que no se podrá cambiar. El nombre visible puede repetirse, tiene de 1 a 50 caracteres y se le quitan los espacios sobrantes.
- **Información sobre el tratamiento de datos** (HU-04): se muestra dentro del registro, con una aceptación obligatoria que no viene marcada. Después se puede releer desde la aplicación con sesión. Va en los dos idiomas.
- **Inicio de sesión con email** (HU-05): el mensaje de error es el mismo exista o no el email. Tras 5 intentos fallidos seguidos sobre un email, hay que esperar 15 minutos. Quien ya tiene sesión y abre el acceso pasa directamente a la aplicación.
- **Cierre de sesión** (HU-08): cierra solo la sesión del dispositivo, no deja ver contenido con el botón atrás y no da error si la sesión ya había caducado.
- **Caducidad por inactividad** (HU-79): la sesión caduca tras 2 horas sin actividad. Escribir en la aplicación cuenta como actividad, tenerla abierta sin tocarla no. Cada dispositivo caduca por separado y, al volver a entrar, el usuario regresa a la pantalla en la que estaba.
- **Contenido protegido** (HU-10): sin sesión, toda pantalla de la aplicación lleva al inicio de sesión o al registro. Al entrar, el usuario llega a la pantalla que intentaba abrir.
- **Borrado manual de una cuenta** (HU-81): mientras no exista la baja desde la aplicación (fase 2), el usuario la pide escribiendo a la dirección de contacto, que aparece en la información sobre los datos. El equipo ejecuta un comando del backend que borra la cuenta y todos sus datos en una sola operación, o no borra nada. Los cambios siguientes añaden sus datos a ese borrado.
- La página de inicio provisional pasa a estar **detrás de la sesión**: es el destino tras registrarse o entrar, hasta que llegue el feed (E4).

## Capabilities

### New Capabilities
- `account-registration`: crear una cuenta con email y contraseña, las reglas del nombre de usuario y del nombre visible, y la información y aceptación del tratamiento de datos.
- `user-session`: iniciar y cerrar sesión con email, la limitación de intentos fallidos y la caducidad por inactividad.
- `access-control`: qué se puede ver con y sin sesión, la redirección al acceso y la vuelta a la pantalla de destino.
- `account-removal`: cómo se pide el borrado de una cuenta y cómo lo ejecuta el equipo, borrando todos sus datos o ninguno.

### Modified Capabilities
- `web-interface`: las comprobaciones de adaptación a la pantalla, accesibilidad y navegadores dejan de limitarse a la página de inicio y pasan a cubrir también las pantallas de acceso, registro e información sobre los datos.

## Impact

- **Backend**: modelo de datos nuevo (usuarios, sesiones e intentos fallidos) con su migración de Prisma, un módulo de autenticación bajo `/api/auth`, una protección común para las rutas que requieren sesión, y el `AccountDeletionService` con el comando `account:delete`. Dependencias nuevas: `argon2`, que ya está en el stack, y `cookie-parser`, un complemento menor de Express, confirmado.
- **Frontend**: pantallas de acceso, registro e información sobre los datos; protección de las rutas; reenvío de `/api` al backend para que la cookie de sesión sea del mismo origen; textos nuevos en `es.json` y `en.json`.
- **Configuración**: variables nuevas en `.env.example`, sin secretos, entre ellas `SUPPORT_EMAIL`, la dirección de contacto (T-2).
- **Pruebas**: Jest para las reglas y la API, Vitest para los formularios, y Playwright con axe para el flujo de registro, acceso y cierre. Playwright pasa a arrancar también el backend y necesita la base de datos, como ya ocurre con `pnpm test:e2e`.

## Fuera de este cambio

- **Google** (RF-2, RF-3; HU-02, HU-06, HU-07): cambio **E1-b** (`add-google-sign-in`), en la **fase 2**. Por eso aún no aparece en el mensaje de datos incorrectos el recordatorio de Google (HU-05 CA-8).
- **Recuperar o crear la contraseña por correo** (RF-6; HU-09): cambio **E1-c** (`add-account-management`), en la **fase 2**. Hasta entonces no se ofrece el enlace de recuperación ni en el email repetido (HU-01 CA-4) ni en la espera tras 5 intentos (HU-05 CA-4). Tampoco existe aún la anulación de la espera al cambiar la contraseña.
- **Cambiar el nombre visible** (RF-61; HU-77) y **darse de baja desde la aplicación** (RF-9; HU-12): cambio **E1-c** (`add-account-management`), en la fase 2. Reutilizará el `AccountDeletionService` de este cambio.
- **Usuarios bloqueados** (RF-8; HU-11, HU-05 CA-5, HU-07 CA-6): van con la administración (**E7**), porque hasta entonces nadie puede bloquear y el mensaje necesita la dirección de contacto (T-2).
- **Criterios de HU-10 que dependen de las inmersiones** (CA-2 vista previa compartida, CA-5 privadas ajenas, CA-6 fotos privadas, CA-8 buscadores): llegan con E2, E4 y E6.
- **Medición de registros** (M-1, E9).
- **Texto definitivo** de la información sobre los datos (T-1): este cambio usa un texto **provisional**, marcado como tal, que habrá que sustituir antes de publicar.
- **Valor de la dirección de contacto** (T-2): se decide al desplegar. En desarrollo se usa un valor de ejemplo.
