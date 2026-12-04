# Tasks

## 1. Modelo de datos y configuración

- [ ] 1.1 Añadir los modelos `User`, `Session` y `LoginThrottle` a `backend/prisma/schema.prisma` (design §8), crear la primera migración con `prisma migrate dev` y añadir los scripts `migrate:dev` y `migrate:deploy` a `backend/package.json`; verificar que `pnpm --filter backend migrate:deploy` crea las tablas en la base de datos local y que `pnpm --filter backend generate` termina sin errores
- [ ] 1.2 Hacer que `test:e2e` del backend aplique `migrate:deploy` antes de las pruebas; verificar que `pnpm --filter backend test:e2e` pasa partiendo de una base de datos sin tablas
- [ ] 1.3 Añadir `APP_ORIGIN` a `backend/src/config/env.ts`, con su valor por defecto y su validación, y `APP_ORIGIN` y `BACKEND_URL` a `.env.example`; verificar con pruebas en `env.spec.ts` el valor por defecto y el rechazo de un origen no válido
- [ ] 1.4 Añadir `argon2` y `cookie-parser` (con sus tipos) al backend y registrar `cookie-parser` en `app.setup.ts`; verificar que `pnpm install` y `pnpm --filter backend build` terminan sin errores
- [ ] 1.5 Actualizar "Puesta en marcha", "Comandos" y "Estado actual" de `AGENTS.md` con el paso de las migraciones y las variables nuevas; verificar que los comandos documentados funcionan tal como están escritos en una base de datos vacía

## 2. Reglas de dominio en el backend

- [ ] 2.1 Implementar la normalización y validación del email, la contraseña, el nombre de usuario, el nombre visible y la aceptación (design §9) en `backend/src/auth/`; verificar con pruebas de Jest cada regla, incluidos «ana@», 7, 8, 64 y 65 caracteres de contraseña, «Marc» frente a «marc» (misma clave de unicidad, pero se conserva cómo se escribió), tildes, ñ, espacios, 2 y 31 caracteres de nombre de usuario, y un nombre visible vacío, solo con espacios, de 51 caracteres y con espacios sobrantes
- [ ] 2.2 Implementar el hash y la verificación de contraseñas con argon2id, incluido el hash de relleno para emails sin cuenta; verificar con Jest que el hash no contiene la contraseña y que la verificación acepta la correcta y rechaza otra
- [ ] 2.3 Implementar la creación, búsqueda, renovación como mucho una vez por minuto y borrado de sesiones con el token guardado como hash SHA-256 y un reloj inyectable (design §1 y §5); verificar con Jest que una sesión con 1 h 59 min de inactividad es válida, que una con 2 h 1 min no lo es y se borra, y que la renovación no escribe dos veces en el mismo minuto
- [ ] 2.4 Implementar el recuento de intentos fallidos por email normalizado (design §7); verificar con Jest la espera tras el quinto fallo, el fin de la espera a los 15 minutos, el reinicio tras un acceso correcto y que se comporta igual con un email sin cuenta

## 3. API de autenticación

- [ ] 3.1 Crear el `SessionGuard` global, el decorador `@Public()` y el acceso al usuario actual, y marcar `health` como pública; verificar con pruebas e2e que una ruta sin marcar responde 401 sin cookie y que `/api/health` sigue respondiendo sin sesión
- [ ] 3.2 Crear el interceptor que exige `Origin` igual a `APP_ORIGIN` y JSON en las peticiones que no son `GET` (design §10); verificar con pruebas e2e que una petición sin `Origin` o con otro origen se rechaza
- [ ] 3.3 Implementar `POST /api/auth/register` con la cookie de sesión y los errores `VALIDATION`, `EMAIL_TAKEN` y `USERNAME_TAKEN`, traduciendo `P2002`; verificar con pruebas e2e el registro correcto, los emails «ana@correo.com» y « Ana@Correo.com », «marc» y «Marc», que el nombre se devuelve tal como se escribió, dos registros simultáneos con el mismo nombre de usuario, la falta de aceptación, los datos no válidos y que la respuesta no incluye el hash
- [ ] 3.4 Implementar `POST /api/auth/login` con `INVALID_CREDENTIALS`, `LOGIN_LOCKED` y `VALIDATION`; verificar con pruebas e2e el acceso con mayúsculas en el email, la misma respuesta para un email sin cuenta y para una contraseña equivocada, la espera tras 5 fallos incluso con la contraseña correcta, el fin de la espera moviendo `lockedUntil` y que los datos vacíos no cuentan como intento
- [ ] 3.5 Implementar `GET /api/auth/me`, `POST /api/auth/activity` y `POST /api/auth/logout`; verificar con pruebas e2e la caducidad moviendo `lastActivityAt` 2 h 1 min hacia atrás, que la actividad mantiene viva la sesión, que el cierre en un dispositivo no afecta a otra sesión del mismo usuario y que el cierre sin sesión o con la sesión caducada responde 204
- [ ] 3.6 Crear el filtro global `ApiExceptionFilter` con el formato `{ code, fields?, reason? }` (design §10); verificar con pruebas e2e que un error de validación lleva `fields`, que una ruta inexistente da 404 `NOT_FOUND` y que un error inesperado da 500 `INTERNAL` sin mensaje ni traza

## 4. Base del frontend: reenvío, protección y estructura

- [ ] 4.1 Crear `frontend/src/proxy.ts` para reenviar `/api/*` a `BACKEND_URL` y redirigir a `/login?next=…` las rutas protegidas sin cookie (design §2 y §3); verificar con Vitest la decisión de qué rutas son públicas y la construcción de `next`
- [ ] 4.2 Implementar la validación del destino `next` (design §4); verificar con Vitest que acepta `/`, `/privacy` y rutas con parámetros, y rechaza `//evil.com`, `/\evil.com`, `https://evil.com`, `/login` y `/register`
- [ ] 4.3 Crear los grupos de rutas `(auth)` y `(app)`, mover la página provisional a `(app)` y crear su layout con la comprobación de `/me` en el servidor, `Cache-Control: no-store` y una cabecera con el botón de cerrar sesión y el enlace a la información sobre los datos; verificar con Vitest que el layout redirige con un 401 y muestra la cabecera con sesión
- [ ] 4.4 Añadir los componentes `input`, `label`, `checkbox`, `dialog` y `alert` de shadcn/ui y registrar sus propiedades de texto en `eslint-rules/no-untranslated-text.mjs`; verificar que `pnpm --filter frontend lint` detecta un texto sin traducir en una de esas propiedades

## 5. Pantallas de registro, acceso e información sobre los datos

- [ ] 5.1 Añadir a `messages/es.json` y `messages/en.json` los textos de `auth`, `register`, `login`, `privacy` (provisional, indicado de forma visible) y `appShell`; verificar que las pruebas de traducciones pasan
- [ ] 5.2 Crear el campo de contraseña con el botón accesible de mostrar y ocultar; verificar con Vitest que cambia entre oculta y visible y que su etiqueta accesible cambia con el estado
- [ ] 5.3 Crear la pantalla `/register` con las reglas en el cliente, el aviso de que el nombre de usuario no se puede cambiar, la casilla de aceptación sin marcar, el diálogo con la información sobre los datos y el paso de confirmación del email (design §11); verificar con Vitest los errores por campo, que se conserva lo escrito salvo la contraseña, el foco en el primer error, la casilla sin marcar, que el diálogo no borra lo escrito y que «Corregir» vuelve al formulario sin crear la cuenta
- [ ] 5.4 Conectar `/register` con la API: con éxito, ir al destino validado; con `EMAIL_TAKEN`, ofrecer el inicio de sesión; con `USERNAME_TAKEN`, marcar el campo y conservar el resto; verificar con Vitest cada respuesta, simulando la API
- [ ] 5.5 Crear la pantalla `/login` con los errores de campos vacíos, el mensaje único de `INVALID_CREDENTIALS`, el aviso de espera de `LOGIN_LOCKED`, el enlace al registro que conserva `next` y la ida al destino validado; verificar con Vitest cada caso, simulando la API
- [ ] 5.6 Hacer que `/login` y `/register` lleven a la aplicación cuando ya hay sesión válida; verificar con Vitest la redirección al destino o a `/`
- [ ] 5.7 Crear `/privacy` dentro de `(app)` con el mismo contenido que el diálogo del registro; verificar con Vitest que se muestra en los dos idiomas

## 6. Actividad, caducidad y cierre de sesión en el cliente

- [ ] 6.1 Crear `ActivityTracker` (design §5): envío de actividad ante `keydown`, `pointerdown` e `input` como mucho cada 5 minutos, temporizador de 2 horas que consulta `/me` antes de redirigir y recarga en `pageshow` con `persisted`; verificar con Vitest y temporizadores falsos que no envía nada sin interacción, que limita los envíos, que reprograma el temporizador si `/me` responde 200 y que redirige con `next` si responde 401
- [ ] 6.2 Hacer que cualquier 401 de una llamada a la API desde el cliente lleve a `/login?next=<ruta actual>`; verificar con Vitest, simulando un 401
- [ ] 6.3 Implementar el cierre de sesión en la cabecera: llamar a `logout`, borrar el estado del cliente y llevar a `/login`; verificar con Vitest que llega a `/login` también cuando `logout` falla

## 7. Pruebas en navegador y comprobación final

- [ ] 7.1 Configurar Playwright para arrancar también el backend construido en el puerto 3101 y la interfaz con `BACKEND_URL` hacia él, con ayudas para crear y borrar usuarios `e2e-…`; adaptar las pruebas existentes de idioma, adaptación a la pantalla y accesibilidad a la página de inicio protegida; verificar que las pruebas existentes pasan
- [ ] 7.2 Escribir las pruebas de Playwright del flujo de registro y acceso (C-1, parte email): registro con entrada directa, email repetido, inicio de sesión, cierre con el botón atrás, redirección y vuelta a la pantalla de destino, también pasando por el registro, y acción en otra pestaña tras cerrar sesión; verificar que pasan en los seis proyectos de navegador
- [ ] 7.3 Extender las comprobaciones de axe y de adaptación a la pantalla al inicio de sesión, al registro, con y sin errores mostrados, y a la información sobre los datos, en los dos idiomas y a 360, 768 y 1280 px; verificar que no hay incumplimientos
- [ ] 7.4 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
- [ ] 7.5 Comprobar a mano en el navegador el registro, el inicio y el cierre de sesión y la vuelta a la pantalla de destino en los dos idiomas; verificar que se cumplen los escenarios de `specs/`

## Workflow follow-up

- Revisar el cambio con `openspec-verify-change`.
- Archivar el cambio con `openspec-archive-change` cuando esté aprobado.
- Actualizar en `docs/backlog/` las notas de alcance de HU-01 CA-4, HU-05 CA-4, CA-5 y CA-8 si se quiere dejar constancia de en qué cambio se completan.
