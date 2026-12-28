# Proposal

> **Fase 2.** Este cambio está aplazado a después del MVP (§4.3 del PRD). No se implementa hasta que el MVP esté terminado. Los cambios del MVP son `add-email-auth`, `add-dive-records`, `add-dive-photos`, `add-my-dives`, `add-dive-discovery` y `add-dive-sharing`.

## Why

Muchos buceadores prefieren no crear otra contraseña. Este cambio añade Google como segunda forma de registrarse y de entrar, y garantiza que un mismo email lleve siempre a la misma cuenta, se entre como se entre. Es el segundo bloque de la épica **E1 — Cuenta y acceso** y completa el flujo de éxito **C-1** (registrarse con email y con Google).

**Cubre:** épica E1, historias **HU-02, HU-06 y HU-07**, y el criterio **HU-05 CA-8**. Requisitos **RF-2, RF-3**, **RF-4** en el registro con Google, y **RNF-9** en el registro con Google.

**Depende de** `add-email-auth` (E1-a): usa sus cuentas, sesiones, reglas de nombres, información sobre los datos y protección del contenido. Se implementa en la fase 2, después de los cambios del MVP. Como `add-dive-sharing` ya existe, este cambio debe conservar el destino `next` en el flujo de Google para que quien llega desde una vista previa compartida acabe en su ficha (HU-58 CA-3 y CA-11).

## What Changes

- **Registro con Google** (HU-02): tras elegir la cuenta en Google, el visitante pasa a un paso para elegir el nombre de usuario y el nombre visible, con el nombre visible ya rellenado con el de Google, y aceptar la información sobre los datos. La cuenta no se crea hasta terminar ese paso. Si lo abandona, la próxima vez empieza ese paso de nuevo.
- **Inicio de sesión con Google** (HU-06): con un email que ya tiene cuenta, se entra directamente. Sin cuenta, se pasa a completar el registro. Siempre se puede escoger con qué cuenta de Google entrar.
- **Una cuenta por email** (HU-07, RF-3):
  - entrar con Google con el email de una cuenta creada con contraseña lleva a esa cuenta;
  - la **primera vez** que ocurre, la contraseña se anula, se cierran las demás sesiones de esa cuenta y se avisa de que se puede crear otra por email;
  - las veces siguientes no se anula nada;
  - una cuenta de Google con otro email es un registro nuevo.
- **Fallos de Google**: si el visitante cancela en Google, vuelve a la pantalla de la que salió sin cuenta ni sesión. Si Google no responde, ve un aviso comprensible y puede usar el email.
- **Recordatorio en el error de acceso** (HU-05 CA-8): el mensaje de datos incorrectos del inicio de sesión con email recuerda que quien usa Google puede entrar con Google o crear una contraseña.
- Las cuentas pueden **no tener contraseña**: las creadas con Google y aquellas cuya contraseña se anuló.

## Capabilities

### New Capabilities
- `google-sign-in`: registrarse y entrar con Google, el paso para completar el registro, la vinculación por email con las cuentas existentes, la anulación de la contraseña la primera vez y los fallos de Google.

### Modified Capabilities
- Ninguna en `openspec/specs/`. Este cambio amplía `account-registration` y `user-session`, que todavía están en el cambio `add-email-auth` sin archivar. Para no modificar especificaciones que aún no existen, los requisitos nuevos van en `google-sign-in`. Si `add-email-auth` se archiva antes de implementar este cambio, se podrá revisar si alguno encaja mejor como modificación de esas especificaciones.

## Impact

- **Backend**:
  - cambia el modelo de datos: la contraseña pasa a ser opcional y se añaden el identificador de Google y una tabla para los registros con Google a medio terminar;
  - nuevas rutas bajo `/api/auth/google`;
  - dependencias nuevas: `passport`, `@nestjs/passport` y `passport-google-oauth20`. Passport ya está en el stack para Google.
- **Frontend**: botones de Google en el acceso y en el registro, la pantalla para completar el registro con Google, los avisos de cancelación, de Google sin respuesta y de contraseña anulada, y el mensaje de error de acceso ampliado. Los textos van en los dos idiomas.
- **Configuración**: credenciales de Google (identificador y secreto del cliente) y una clave para firmar la cookie temporal del flujo, en `.env`. Son **secretos**: en `.env.example` solo van sus nombres.
- **Externo**: un proyecto de Google Cloud con su cliente OAuth. La dirección de vuelta autorizada es la de la interfaz (`http://localhost:3000/api/auth/google/callback` en local), no la del backend.
- **Pruebas**: un servidor OAuth falso, solo para las pruebas, que sustituye a Google en Jest y Playwright.

## Fuera de este cambio

- **Crear la contraseña por correo** (RF-6, HU-07 CA-3): cambio **E1-c**. Aquí se avisa de que se puede crear una, pero el enlace por correo llega con E1-c.
- **Usuarios bloqueados** (RF-8, HU-06 CA-5, HU-07 CA-6): van con la administración (**E7**), igual que en E1-a.
- **Medición de registros por método** (M-1, E9).
- Otros proveedores de identidad.
