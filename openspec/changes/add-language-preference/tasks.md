# Tasks

> **Fase 2.** Requiere los cambios del MVP y `add-administration` implementado.

## 1. Backend

- [ ] 1.1 Añadir `Locale` y `User.locale` en la migración `add-language-preference`, y `locale` a `GET /api/auth/me` (design §1); verificar con pruebas e2e que las cuentas existentes quedan en `en` y que `/me` devuelve el idioma
- [ ] 1.2 Crear `setLocaleCookie` e implementar `PATCH /api/me/locale`; verificar con Jest los atributos de la cookie y con pruebas e2e un valor válido, uno no válido y sin sesión
- [ ] 1.3 Tomar el idioma de `NEXT_LOCALE` en el registro con email y guardarlo en `scubalog_oauth` para el registro con Google, y escribir la cookie con el idioma de la cuenta al iniciar sesión por las dos vías (design §2); verificar con pruebas e2e el registro con `es`, con `en` y sin cookie, el registro con Google empezado en `es`, el inicio de sesión que escribe la cookie y el cierre de sesión que no la toca

## 2. Frontend

- [ ] 2.1 Ampliar `i18n/request.ts` con el idioma de la cuenta mediante `getMe()` memorizado, y crear `LocaleCookieSync` (design §3); verificar con Vitest cada caso del orden de elección y la copia de la cookie
- [ ] 2.2 Ampliar `LocaleSwitcher` con el grupo accesible, `lang` en cada opción, el guardado en la cuenta con sesión y el aviso si falla, y ponerlo en todas las cabeceras y en el menú del móvil (design §4); verificar con Vitest las dos variantes, el aviso sin cambio si falla, `aria-pressed` y `lang`
- [ ] 2.3 Pasar el idioma a las etiquetas y los controles del mapa de MapLibre y a las peticiones de Photon (design §5); verificar con Vitest que el `text-field` y los textos de los controles cambian al cambiar de idioma sin recrear el mapa, y que Photon recibe `lang=en` en inglés y `lang=default` en español
- [ ] 2.4 Revisar los títulos de pestaña, las claves de gas y los textos de los códigos de error, y añadir `overflow-wrap: anywhere` a títulos y nombres (design §6 y §7); verificar con Vitest que cada código de error de la API tiene su texto en los dos idiomas y que «Nitrox» y «Trimix» son iguales en ambos

## 3. Pruebas en navegador y comprobación final

- [ ] 3.1 Escribir las pruebas de Playwright de E8 de design §8, incluido el recorrido de títulos y etiquetas accesibles con las palabras centinela; verificar que pasan en los seis proyectos de navegador
- [ ] 3.2 Extender axe y las comprobaciones de adaptación a la pantalla al selector, dentro y fuera del menú del móvil, y a una ficha con un título largo en otro alfabeto, en los dos idiomas y a 360, 768 y 1280 px; verificar que no hay incumplimientos
- [ ] 3.3 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
- [ ] 3.4 Probar a mano con dos navegadores la misma cuenta, cambiando de idioma en uno con un formulario a medias en el otro, y el selector con un lector de pantalla en los dos idiomas; verificar que se cumplen los escenarios de `specs/`

## Workflow follow-up

- Revisar el cambio con `openspec-verify-change`.
- Archivar el cambio con `openspec-archive-change` después de `add-administration`. Al archivarlo, el requisito modificado de `web-interface` sustituye al de la base técnica.
