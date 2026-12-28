# Tasks

> **Fase 2.** Requiere los cambios del MVP y `add-email-auth` y `add-google-sign-in` implementados.

## 1. Modelo de datos y configuración

- [ ] 1.1 Crear `PasswordResetToken` y añadir `Session.reauthenticatedAt` (design §2 y §4), con la migración `add-account-management`; verificar que `pnpm --filter backend migrate:deploy` la aplica sobre una base de datos con cuentas existentes sin cambiar sus datos
- [ ] 1.2 Añadir `MAIL_TRANSPORT`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` y `MAIL_OUTBOX_FILE` a `env.ts`, y sus nombres a `.env.example` (design §1 y §8); verificar con pruebas en `env.spec.ts` los valores por defecto, que con `smtp` son obligatorios `SMTP_USER`, `SMTP_PASSWORD` y `MAIL_FROM`, que en producción se exige `smtp` y se rechaza `MAIL_OUTBOX_FILE`, y que los mensajes de error no muestran la contraseña
- [ ] 1.3 Añadir `nodemailer` (con sus tipos) al backend; verificar que `pnpm install` y `pnpm --filter backend build` terminan sin errores
- [ ] 1.4 Documentar en `AGENTS.md` cómo leer los correos en el log durante el desarrollo y cómo configurar el envío real con Gmail (verificación en dos pasos, contraseña de aplicación y variables); verificar que, siguiendo esos pasos, se encuentra el enlace en el log tras pedirlo en local

## 2. Capa de correo

- [ ] 2.1 Crear la interfaz `Mailer`, el `MailModule` global, que elige la implementación según `MAIL_TRANSPORT`, y `LogMailer`, con la escritura opcional en `MAIL_OUTBOX_FILE`; verificar con Jest que el correo aparece en el log y como una línea JSON en el fichero, y que el módulo elige la implementación correcta
- [ ] 2.2 Crear `SmtpMailer` con `nodemailer` para el SMTP de Gmail (puerto 587 con STARTTLS), con la comprobación de la conexión al arrancar sin impedir el arranque; verificar con Jest, usando `streamTransport`, el remitente, el destinatario, el asunto y las versiones en texto y HTML, y que un fallo de `verify()` se registra en el log sin lanzar error
- [ ] 2.3 Crear la plantilla en inglés del correo de recuperación, en texto y en HTML, con el enlace sobre `APP_ORIGIN`; verificar con Jest que contiene el enlace, que está en inglés y que el HTML escapa los valores

## 3. Recuperación de la contraseña en el backend

- [ ] 3.1 Implementar `POST /api/auth/password/forgot` con la respuesta 202 inmediata y el trabajo después de responder (design §2); verificar con pruebas e2e y un `Mailer` en memoria que se envía un correo a un email con cuenta, también sin contraseña; que no se envía nada a un email sin cuenta, con la misma respuesta; que un email no válido responde 400; y que una segunda petición invalida el primer enlace
- [ ] 3.2 Implementar `GET /api/auth/password/reset/:token` y `POST /api/auth/password/reset` en una transacción; verificar con pruebas e2e el cambio correcto (la nueva sirve y la anterior no), el enlace caducado moviendo `expiresAt`, el usado, el sustituido y el alterado (410 sin distinguir el motivo), una contraseña de 7 o 65 caracteres que conserva el enlace, el cierre de todas las sesiones, la anulación de la espera de `LoginThrottle`, y una cuenta de Google que después entra con los dos métodos sin que se anule la contraseña

## 4. Mi cuenta y la baja en el backend

- [ ] 4.1 Implementar `GET /api/account` y `PATCH /api/account` (design §3); verificar con pruebas e2e los datos devueltos con `hasPassword`, el cambio correcto con espacios sobrantes, el nombre repetido, vacío o de 51 caracteres sin cambios, y que enviar `username` se rechaza sin cambiar nada
- [ ] 4.2 Implementar `POST /api/account/reauthenticate` con el recuento de intentos de E1-a (design §4); verificar con pruebas e2e la contraseña correcta, la equivocada (que cuenta como intento), la espera tras 5 fallos, `NO_PASSWORD` en una cuenta sin contraseña y que la identificación no sirve desde otra sesión del mismo usuario
- [ ] 4.3 Añadir el modo `from=reauth` al flujo de Google de E1-b, con la sesión de origen en `scubalog_oauth`; verificar con pruebas e2e y el servidor falso que con el email de la sesión se fija `reauthenticatedAt` sin crear sesión ni vincular, que con otro email redirige con `google=mismatch` sin cambiar nada, que exige sesión y que rechaza volver con otra sesión
- [ ] 4.4 Implementar el `AccountDeletionService` con participantes y `DELETE /api/account` (design §6); verificar con Jest que un participante que falla deshace todo el borrado, y con pruebas e2e el 403 sin identificación o pasados 5 minutos, la baja correcta con dos sesiones abiertas (cerradas las dos), el borrado de la fila de `LoginThrottle` y el nuevo registro con el mismo email y el mismo nombre de usuario, que da una cuenta vacía

## 5. Interfaz

- [ ] 5.1 Añadir a `messages/es.json` y `messages/en.json` los textos de `forgotPassword`, `resetPassword`, `account` y `accountDeletion`, y los avisos `password-changed` y `account-deleted`; verificar que las pruebas de traducciones pasan
- [ ] 5.2 Crear `/forgot-password` con el email rellenado desde `?email=` y el mismo mensaje de confirmación siempre; verificar con Vitest el mensaje tras enviar y el error de un email no válido
- [ ] 5.3 Crear `/reset-password`, que comprueba el enlace antes de mostrar el formulario y usa el campo de contraseña con mostrar y ocultar; verificar con Vitest el enlace no válido con la opción de pedir otro, los errores de longitud, que mantiene el formulario tras un error y la ida a `/login?notice=password-changed`
- [ ] 5.4 Añadir los accesos a la recuperación en `/login`, en el aviso de `EMAIL_TAKEN`, en el de `LOGIN_LOCKED`, en el mensaje de `INVALID_CREDENTIALS` y en los avisos de Google (design §7), y los avisos `password-changed` y `account-deleted` en `/login`; verificar con Vitest que cada uno enlaza a `/forgot-password`
- [ ] 5.5 Crear `/account` con el enlace desde la cabecera, el email y el nombre de usuario sin edición, y el nombre visible con editar, guardar y cancelar; verificar con Vitest la edición correcta con la cabecera actualizada, la cancelación, los errores que mantienen el anterior y que el nombre de usuario no es editable
- [ ] 5.6 Crear el diálogo de baja con sus tres pasos, la identificación por contraseña o por Google, la reapertura con `?delete=1`, el aviso `google=mismatch`, el reintento tras un error y la ida a `/login?notice=account-deleted` (design §5); verificar con Vitest cada paso, la cancelación sin llamadas a la API y el foco al cambiar de paso

## 6. Pruebas en navegador y comprobación final

- [ ] 6.1 Configurar `MAIL_OUTBOX_FILE` en el backend de Playwright y añadir una ayuda para leer el último enlace enviado a un email; verificar que las pruebas existentes siguen pasando
- [ ] 6.2 Escribir las pruebas de Playwright de la recuperación con el enlace del fichero, de la creación de una contraseña en una cuenta de Google, del enlace usado y del cambio del nombre visible; verificar que pasan en los seis proyectos de navegador
- [ ] 6.3 Escribir las pruebas de Playwright de la baja con contraseña y con Google (servidor falso), de la cancelación y del nuevo registro con el mismo email; verificar que pasan en los seis proyectos de navegador
- [ ] 6.4 Extender axe y las comprobaciones de adaptación a la pantalla a `/forgot-password`, `/reset-password`, `/account` y cada paso del diálogo de baja, en los dos idiomas; verificar que no hay incumplimientos
- [ ] 6.5 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
- [ ] 6.6 Probar a mano en el navegador la recuperación leyendo el enlace en el log, el cambio del nombre visible y la baja; verificar que se cumplen los escenarios de `specs/`
- [ ] 6.7 Con `MAIL_TRANSPORT=smtp` y una cuenta de Gmail con contraseña de aplicación, pedir un enlace a un buzón real; verificar que el correo llega en inglés a la bandeja de entrada, no a spam, y que el enlace permite cambiar la contraseña

## Workflow follow-up

- Revisar el cambio con `openspec-verify-change`.
- Archivar el cambio con `openspec-archive-change` después de `add-email-auth` y `add-google-sign-in`.
