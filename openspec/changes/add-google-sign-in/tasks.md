# Tasks

> **Fase 2.** Requiere los cambios del MVP y `add-email-auth` implementado.

## 1. Modelo de datos, configuración y dependencias

- [ ] 1.1 Hacer opcional `passwordHash`, añadir `googleLinkedAt` a `User` y crear `PendingGoogleSignup` (design §4 y §5), con la migración `add-google-sign-in`; verificar que `pnpm --filter backend migrate:deploy` la aplica sobre una base de datos con cuentas de E1-a sin perder sus contraseñas
- [ ] 1.2 Añadir a `env.ts` `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `COOKIE_SECRET` y las URL de Google solo para pruebas (design §6), y sus nombres a `.env.example`; verificar con pruebas en `env.spec.ts` los valores por defecto, que `COOKIE_SECRET` es obligatorio y de al menos 32 caracteres, que las credenciales son obligatorias con `NODE_ENV=production` y que las URL de prueba se rechazan en producción
- [ ] 1.3 Añadir `passport`, `@nestjs/passport` y `passport-google-oauth20` (con sus tipos) y configurar `cookie-parser` con `COOKIE_SECRET`; verificar que `pnpm install` y `pnpm --filter backend build` terminan sin errores
- [ ] 1.4 Documentar en `AGENTS.md` cómo crear el cliente OAuth en Google Cloud, la dirección de vuelta del puerto 3000 y las variables nuevas; verificar que con esos pasos se puede entrar con una cuenta de Google de prueba en local

## 2. Servidor OAuth falso para las pruebas

- [ ] 2.1 Crear `backend/test/support/fake-google/`: `/authorize` con un formulario para elegir email, nombre y si está verificado, más «Aceptar» y «Cancelar»; `/token`; `/userinfo`; y la simulación de Google sin respuesta (design §8); verificar con una prueba de Jest que una petición a `/authorize` seguida de `/token` y `/userinfo` devuelve el perfil elegido

## 3. Flujo OAuth en el backend

- [ ] 3.1 Implementar el almacén de `state` y PKCE en la cookie firmada `scubalog_oauth` (design §1); verificar con Jest que acepta un `state` correcto y rechaza uno distinto, una firma alterada y una cookie de más de 10 minutos
- [ ] 3.2 Configurar la estrategia de Google con `prompt=select_account`, los permisos `openid email profile` y las URL configurables, e implementar `GET /api/auth/google/start` con `from` y `next` validados; verificar con pruebas e2e que redirige al servidor falso con `state`, `code_challenge` y `prompt=select_account`, y que sin credenciales redirige con `google=unavailable`
- [ ] 3.3 Implementar la vinculación con anulación la primera vez (design §4) y el login con email en cuentas sin contraseña; verificar con Jest, con un reloj inyectado, los cuatro casos de contraseña sí o no y vinculada sí o no, y con pruebas e2e que un login con email en una cuenta sin contraseña responde `INVALID_CREDENTIALS` y cuenta como intento fallido
- [ ] 3.4 Implementar `GET /api/auth/google/callback` con la decisión de design §3 y la cookie de aviso `scubalog_notice`; verificar con pruebas e2e y el servidor falso: cuenta existente creada con Google, cuenta existente con contraseña (anulación, cierre de la otra sesión y aviso), segunda entrada sin cambios, email con mayúsculas, email sin verificar, cancelación, Google sin respuesta, vuelta sin cookie y `state` alterado
- [ ] 3.5 Implementar el registro a medias, `GET /api/auth/google/pending` y `POST /api/auth/google/complete` (design §5); verificar con pruebas e2e el alta sin contraseña con sesión, el nombre de usuario ocupado conservando el registro a medias, la falta de aceptación, el registro caducado (410), la sustitución por un intento nuevo y el email registrado entretanto, que entra en la cuenta existente con la anulación

## 4. Interfaz

- [ ] 4.1 Añadir a `messages/es.json` y `messages/en.json` los textos del grupo `google` y el mensaje ampliado de `INVALID_CREDENTIALS`; verificar que las pruebas de traducciones pasan
- [ ] 4.2 Añadir el botón «Continuar con Google» a `/login` y `/register`, como enlace a `/start` con `from` y `next`; verificar con Vitest que el enlace lleva los parámetros correctos y que el botón tiene un nombre accesible
- [ ] 4.3 Mostrar en `/login` y `/register` los avisos de `google=cancelled|unavailable|unverified|expired`, cada uno con su salida por email, y el mensaje de datos incorrectos con el recordatorio de Google (HU-05 CA-8); verificar con Vitest cada aviso en las dos pantallas y el mensaje ampliado
- [ ] 4.4 Crear `/register/google` reutilizando los campos, la casilla y el diálogo del registro con email, con el nombre visible sugerido y el email que no se puede cambiar, y redirigir a `/register?google=expired` si no hay registro a medias; verificar con Vitest el nombre sugerido editable, el email no editable, los errores por campo conservando lo escrito, el aviso de `USERNAME_TAKEN` y la ida al destino tras el alta
- [ ] 4.5 Mostrar en el layout de `(app)` el aviso de contraseña anulada a partir de `scubalog_notice` y borrar la cookie; verificar con Vitest que aparece una vez y no vuelve a aparecer al recargar

## 5. Pruebas en navegador y comprobación final

- [ ] 5.1 Añadir el servidor falso como `webServer` de Playwright en el puerto 3102 y apuntar el backend de pruebas a él; verificar que las pruebas existentes siguen pasando
- [ ] 5.2 Escribir las pruebas de Playwright de C-1 con Google: registro con Google con el nombre sugerido y entrada directa; entrada con Google en una cuenta creada con contraseña, con el aviso y la contraseña ya no válida; segunda entrada sin aviso; cancelación desde el acceso y desde el registro; Google sin respuesta; y vuelta a la pantalla de destino; verificar que pasan en los seis proyectos de navegador
- [ ] 5.3 Extender axe y las comprobaciones de adaptación a la pantalla a `/register/google` y a `/login` y `/register` con cada aviso de Google, en los dos idiomas; verificar que no hay incumplimientos
- [ ] 5.4 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
- [ ] 5.5 Probar a mano con una cuenta real de Google en modo de pruebas el registro, la entrada en una cuenta existente con la anulación de la contraseña y la cancelación; verificar que se cumplen los escenarios de `specs/google-sign-in/spec.md`

## Workflow follow-up

- Revisar el cambio con `openspec-verify-change`.
- Archivar el cambio con `openspec-archive-change` después de `add-email-auth`.
