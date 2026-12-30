# Proposal

> **Fase 2.** Este cambio está aplazado a después del MVP (§4.3 del PRD). No se implementa hasta que el MVP esté terminado. Los cambios del MVP son `add-email-auth`, `add-dive-records`, `add-dive-photos`, `add-my-dives`, `add-dive-discovery` y `add-dive-sharing`.

## Why

Con E1-a y E1-b un buceador puede crear su cuenta y entrar, pero no puede volver si olvida la contraseña, ni crear una si entró con Google, ni corregir su nombre, ni irse llevándose sus datos. Este cambio cierra la épica **E1 — Cuenta y acceso** con la recuperación de la contraseña, el cambio del nombre visible y la baja que exige el RGPD.

**Cubre:** épica E1, historias **HU-09, HU-77 y HU-12**, y la parte de **HU-05 CA-4** y **HU-01 CA-4** que dependía de la recuperación. Requisitos **RF-6, RF-61, RF-9** y **RNF-9** (la baja).

**Depende de** `add-email-auth` (E1-a) y `add-google-sign-in` (E1-b), y se implementa después de los cambios del MVP. El borrado de la cuenta ya existe en `add-email-auth` (`AccountDeletionService` y el comando `account:delete`), con los participantes de E2: este cambio añade la baja desde la aplicación sobre ese servicio.

## What Changes

- **Recuperar o crear la contraseña por correo** (HU-09, RF-6):
  - se pide desde el inicio de sesión con el email y se responde siempre lo mismo, exista o no la cuenta;
  - el correo, en inglés, lleva un enlace de un solo uso que caduca en 1 hora; solo vale el último;
  - con el enlace se elige una contraseña nueva de 8 a 64 caracteres, con opción de mostrarla;
  - al cambiarla, la anterior deja de servir, se cierran todas las sesiones de la cuenta y se anula la espera por intentos fallidos;
  - quien entró con Google puede así crear una contraseña y usar los dos métodos.
- **Enlaces a la recuperación** que E1-a y E1-b dejaron pendientes: en el aviso de email ya registrado (HU-01 CA-4), en la espera tras 5 intentos (HU-05 CA-4) y en los avisos de Google que mencionan crear una contraseña.
- **Mi cuenta**: una pantalla con el email, el nombre de usuario, que no se puede cambiar, y el nombre visible, que se puede editar y guardar o cancelar con las mismas reglas que en el registro (HU-77, RF-61).
- **Darse de baja** (HU-12, RF-9):
  - se pide desde Mi cuenta. Se explica qué se borra, que no se puede deshacer y que lo enviado por WhatsApp o Facebook puede seguir viéndose;
  - para confirmar hay que volver a identificarse: con la contraseña o, si la cuenta no tiene, pasando otra vez por Google;
  - el borrado es completo o no se hace, cierra todas las sesiones, libera el email y el nombre de usuario, y termina en el acceso con una confirmación.
- **Envío de correo detrás de una capa propia**, con dos implementaciones: **SMTP de Gmail** (gratuito), que es el proveedor elegido, y **escritura en el log**, para el desarrollo y las pruebas.

## Capabilities

### New Capabilities
- `password-recovery`: pedir el enlace, sus reglas de caducidad y uso, elegir la contraseña nueva y sus efectos sobre las sesiones y los intentos fallidos.
- `account-profile`: la pantalla Mi cuenta y el cambio del nombre visible.
- `account-deletion`: la baja, la nueva identificación, qué se borra y cómo termina.

### Modified Capabilities
- Ninguna en `openspec/specs/`. Los enlaces a la recuperación que se añaden en pantallas de `add-email-auth` y `add-google-sign-in` se especifican en `password-recovery`, porque esas especificaciones aún no están archivadas.

## Impact

- **Backend**:
  - tabla de enlaces de recuperación y marca de nueva identificación en la sesión;
  - rutas bajo `/api/auth/password` y `/api/account`;
  - un módulo de correo con una capa propia, una implementación SMTP para Gmail y otra que escribe en el log;
  - el flujo de Google de E1-b acepta un modo de nueva identificación.
- **Frontend**: pantallas para pedir el enlace, elegir la contraseña nueva y Mi cuenta, y el diálogo de baja. Textos en los dos idiomas.
- **Configuración**: cómo se envía el correo (`log` o `smtp`), el servidor SMTP, la cuenta de Gmail con su **contraseña de aplicación** (un **secreto**: en `.env.example` solo va su nombre), el remitente y, solo para las pruebas, un fichero donde se guardan los correos «enviados».
- **Dependencias**: `nodemailer`, la librería habitual para enviar por SMTP desde Node.
- **Externo**: una cuenta de Gmail con verificación en dos pasos y una contraseña de aplicación.

## Fuera de este cambio

- **Borrar inmersiones, imágenes, «me gusta» y favoritas** (HU-12 CA-1, CA-5) y **enlaces compartidos de una cuenta borrada** (CA-6): esos datos aún no existen. Este cambio fija la regla de que la baja borra todo lo del usuario, y cada épica que añada datos (E2, E5, E6) los incluirá en la baja.
- **Recuentos del MVP tras la baja** (HU-12 CA-10): E9.
- **Usuarios bloqueados** (HU-09 CA-8, RF-8) y **baja del administrador** (HU-12 CA-11): E7. Hasta entonces no hay ni bloqueo ni administradores.
- **Limitar las peticiones repetidas de recuperación** (FA-28), **el correo en el idioma del usuario** (FA-26), **avisar por correo del cambio de contraseña** (FA-29), **plazo para arrepentirse de la baja** (FA-31) y **descargar los datos** (FA-32): fuera del MVP.
- Cambiar la contraseña desde Mi cuenta conociendo la actual: no está en el PRD. Se hace con el enlace por correo.
