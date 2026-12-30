# Tasks

> **Fase 2.** Requiere los cambios del MVP y `add-dive-sharing` implementado.

## 1. Base de datos, rol y visibilidad

- [ ] 1.1 Añadir `Role`, `User.role`, `User.blockedAt` y `Dive.hiddenAt`, el índice de ocultas, el índice de email y los índices del feed con `hiddenAt IS NULL` en la migración `add-administration` (design §1); verificar con pruebas e2e que las cuentas nuevas son `USER` y con `EXPLAIN` que el listado de ocultas y el feed usan sus índices
- [ ] 1.2 Crear el script `admin:set-role` y la prueba que falla si se escribe `role` fuera de él; verificar con una prueba e2e que el script cambia el rol y que la prueba falla con una escritura de ejemplo
- [ ] 1.3 Ampliar `visibility.ts` con las ocultas y los autores bloqueados, añadir `canModerate`, el motivo `HIDDEN` de `canShare`, la exclusión de bloqueados en la búsqueda de usuarios, y `canModerate` en `DiveAccessPolicy` (design §2); verificar con Jest todas las combinaciones y con la matriz de visibilidad ampliada en e2e
- [ ] 1.4 Crear `AdminGuard` con el 404 de ruta y añadir `role` a `GET /api/auth/me` (design §3); verificar con pruebas e2e el 404 para un buceador en todas las rutas de `/api/admin`, el 401 sin sesión y que retirar el rol corta la siguiente petición

## 2. Bloqueo

- [ ] 2.1 Comprobar el bloqueo en el `SessionGuard`, borrando las sesiones y la cookie con 403 `ACCOUNT_BLOCKED`, en el inicio de sesión con email y con Google, y en la baja (design §7); verificar con pruebas e2e las dos sesiones cerradas en la siguiente petición, la contraseña correcta frente a la incorrecta, Google con el servidor OAuth falso, la recuperación seguida de un inicio de sesión bloqueado, el registro con el mismo email y la baja rechazada
- [ ] 2.2 Implementar `PUT` y `DELETE /api/admin/users/:id/block`; verificar con pruebas e2e bloquear y desbloquear también repetidos, el 403 a uno mismo y a otro administrador, el 404 de una cuenta borrada, que no se borra nada, que los «me gusta» del bloqueado siguen contando y que al desbloquear vuelve todo salvo las ocultas
- [ ] 2.3 Reutilizar `SUPPORT_EMAIL` de `add-email-auth` (ya está en `.env.example` y es obligatoria en producción) para la pantalla `/account-blocked`; verificar con Vitest que la pantalla recibe el valor configurado

## 3. Moderación y listados

- [ ] 3.1 Implementar `GET /api/admin/dives/:id`, `PUT` y `DELETE …/hidden` y `DELETE /api/admin/dives/:id` con las comprobaciones con bloqueo de fila (design §4); verificar con pruebas e2e las respuestas, las repeticiones sin error, el 404 idéntico para una privada y una eliminada, el 403 en una propia, que una oculta sigue oculta al editarla y al cambiar su visibilidad, que ocultar no borra nada, que eliminar borra fotos, «me gusta» y favoritas y la edición posterior da 404, y que el `Mailer` sigue vacío
- [ ] 3.2 Añadir `hidden` a las respuestas del autor y el 409 `HIDDEN` a `share` (design §5); verificar con pruebas e2e que el autor recibe `hidden` sin `hiddenAt` y que `share` da `HIDDEN` antes que `PRIVATE`
- [ ] 3.3 Implementar `GET /api/admin/hidden-dives`, `GET /api/admin/users`, `GET /api/admin/users/:id` y `GET /api/admin/users/:id/dives` (design §6); verificar con pruebas e2e el orden y el filtro de ocultas, que una oculta que pasa a privada sale y vuelve, la búsqueda por email sin acentos con «solo bloqueados», que las claves de usuario no incluyen la contraseña, y las inmersiones de un bloqueado con la oculta marcada, sin privadas y sin totales

## 4. Interfaz

- [ ] 4.1 Añadir a `messages/es.json` y `messages/en.json` los textos de `admin`, `moderation`, `blockedAccount` y los nuevos de `visibility` y `share`; verificar que las pruebas de traducciones pasan
- [ ] 4.2 Crear el layout de `/admin` con `notFound()`, el enlace «Administración» de la cabecera según el rol y la redirección a `/account-blocked` con `ACCOUNT_BLOCKED`; verificar con Vitest cada caso
- [ ] 4.3 Crear `ModerationPanel` en la ficha ajena, la ficha de moderación `/admin/dives/[id]` y la confirmación de eliminar (design §4), y añadir sus propiedades de texto a `no-untranslated-text.mjs`; verificar con Vitest la visibilidad del panel, la navegación tras ocultar, las marcas y los botones según el estado, la ausencia de «me gusta» y favorita, la confirmación con el foco en «Cancelar», y el aviso con un fallo
- [ ] 4.4 Crear `/admin/users`, `/admin/users/[id]` y `/admin/hidden` con la confirmación de bloquear (design §6 y §7); verificar con Vitest la búsqueda, «solo bloqueados», los distintivos, que no se ofrece bloquear a uno mismo ni a otro administrador, los estados vacío y de error, «Cargar más», «Volver a mostrar» desde la lista, «la cuenta ya no existe» y la restauración de la posición
- [ ] 4.5 Añadir el estado «oculta por moderación» a `VisibilityBadge`, al marcador del mapa propio, al aviso de la ficha propia y a `ShareOptions` (design §5); verificar con Vitest los dos distintivos a la vez, el nombre accesible del marcador, el aviso y el texto de `HIDDEN` sin la indicación de hacerla pública
- [ ] 4.6 Crear la pantalla pública `/account-blocked` con `SUPPORT_EMAIL`; verificar con Vitest el texto, el enlace `mailto:` y el acceso a la página de inicio de sesión

## 5. Pruebas en navegador y comprobación final

- [ ] 5.1 Escribir las pruebas de Playwright de E7 de design §8; verificar que pasan en los seis proyectos de navegador
- [ ] 5.2 Extender axe y las comprobaciones de adaptación a la pantalla a las pantallas de administración, las confirmaciones, la ficha de moderación, `/account-blocked` y las marcas propias, en los dos idiomas y a 360, 768 y 1280 px; verificar que no hay incumplimientos
- [ ] 5.3 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
- [ ] 5.4 Probar a mano con dos navegadores (administrador y buceador) ocultar, volver a mostrar, eliminar, bloquear con la sesión del buceador abierta y desbloquear, también con un lector de pantalla en las confirmaciones; verificar que se cumplen los escenarios de `specs/`

## Workflow follow-up

- Revisar el cambio con `openspec-verify-change`.
- Archivar el cambio con `openspec-archive-change` después de `add-dive-sharing`.
