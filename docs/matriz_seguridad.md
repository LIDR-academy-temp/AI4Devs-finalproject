# Matriz de seguridad: cumplimiento de las reglas en los últimos 15 commits

- **Fecha:** 2026-12-01. **Puesta al día** el mismo día, tras aplicar sus cambios ([ADR-0133](adr/0133-reglas-que-fallaban-en-la-matriz-de-seguridad.md)): columna «Ahora» y sección «Estado tras los cambios».
- **Rango:** `ca4c8db..c2eb196` (los 15 últimos commits de `develop`: 8 commits normales y 7 merges). Es casi el mismo rango que revisó [RA-008](https://github.com/palices/daspot/blob/develop/docs/revision-adversarial/RA-008-ramas-tutorial-y-despejar-la-pantalla.md) (`05c6d72..c529fbc`), más los 7 commits posteriores al cierre.
- **Qué mide:** cada regla escrita en el proyecto (`CLAUDE.md`, `docs/harness.md`, `AGENTS.md`, el `CLAUDE.md` global del usuario, los `README.md` de `docs/` y la skill `cerrar-sesion`), cuántas veces se activó en esos 15 commits, cuántas se cumplió y cuál deja de funcionar.
- **Cómo:** con `git log`, `git show` y `git diff` sobre el rango, `docs/prompts.md` (sección 18) para saber qué pidió el usuario, RA-008 y, sobre una copia limpia de `c2eb196` (sin los cambios sin commit de `feat/despejar-pantalla`), `npx tsc --noEmit`, `npx expo lint` y `npm test`.
- **Lo que no se puede ver en git** (lo que se dijo en la conversación, lo que pasó en el móvil, los comandos que no dejan huella) va como «No verificable».
- **Columna «Ahora»:** el estado de cada regla tras los cambios, sobre el árbol de trabajo de `feat/despejar-pantalla` (sin commit: ADR-0132, de la otra sesión, y ADR-0133). Los 15 commits no cambian: lo que no se cumplió entonces sigue sin cumplirse en la historia. Sobre ese árbol, `npx tsc --noEmit` y `npx expo lint`, sin errores, y `npm test`, 317 de 317 (83 grupos).

## Resumen

| Estado | En los 15 commits | Ahora | Significado |
| --- | --- | --- | --- |
| Funciona | 25 | 33 | Se activó y se cumplió siempre |
| Parcial | 10 | 1 | Se cumplió en parte, o se cumple en el código pero la regla escrita no está al día |
| **Falla** | **3** | **0** | Se activó y no se cumplió |
| Arreglada, sin probar | — | 5 | La regla o su mecanismo ya cubren el hueco, pero aún no ha habido ningún caso que lo demuestre |
| Sustituida | — | 1 | La sustituye otra regla (la 39, por H4) |
| Sin uso | 6 | 6 | No se activó en el rango (no hubo ningún caso) |
| No verificable | 5 | 4 | No deja huella en git ni en la documentación |
| **Total** | **49** | **50** | Ahora con H4 (fila 50) |

**Ahora no falla ninguna.** La 21 funciona: los dos `P` que faltaban son P33 y P34. La 22 también: la revisión de seguridad por grupos del permiso de la galería se hizo y dio S25 (la promesa «no se sube nada») y S26 (el tutorial lleva al aviso de Cerca). Las dos, el 2026-12-01. Lo que esos hallazgos piden arreglar en la app no es de esta matriz: va en `docs/antes-de-produccion.md` (filas 6 y 22). Detalle en «Estado tras los cambios».

**Las que dejaban de funcionar** en los 15 commits (detalle y causa en «Reglas que fallan»):

1. **Problemas resueltos:** se resolvieron dos fallos y no hay ningún `P` nuevo (el último es P31, del 2026-11-24).
2. **Seguridad al tocar permisos o almacenamiento:** `137fa53` cambia el flujo del permiso de la galería y `docs/seguridad/` no se tocó en ninguno de los 15 commits.
3. **Los ADR no se reescriben:** ADR-0124, ya fusionado, se cambió por dentro en `21b916c` en vez de crear un ADR nuevo.

Y una debilidad que afecta a varias reglas: **lo que pasa después del cierre de sesión no queda registrado.** De los 6 commits posteriores al cierre no hay ningún prompt en `docs/prompts.md` (se añaden en el próximo cierre), así que no se puede comprobar si el usuario pidió esos commits, merges, pushes y borrados de ramas.

La primera versión de esta matriz daba también como fallo **H3** (dos ramas para dos peticiones pequeñas tras el cierre). El usuario aclaró que era lo correcto: «nunca se sabe si va a ser pequeño o no. Abre una rama nueva como está establecido.» Ahora H3 lo dice (fila 3).

**Qué se ha cambiado** por esta matriz, el 2026-12-01: ver «Lo que se aplicó», al final ([ADR-0133](adr/0133-reglas-que-fallaban-en-la-matriz-de-seguridad.md)).

## Los 15 commits

| # | Commit | Tipo | Rama | Qué | ¿Petición registrada? |
| --- | --- | --- | --- | --- | --- |
| 1 | `137fa53` | feat | `feat/tutorial-interactivo` | Tutorial interactivo y bienvenida (T17, RF-21, ADR-0124) | No: prompts.md lo cita sin un «commit» del usuario |
| 2 | `2d72114` | fix | `fix/reborde-botones-panel` | Reborde claro en los círculos del panel (ADR-0125) | Rama, sí («[Rama nueva]»); commit, no consta |
| 3 | `44f9c4b` | merge | `feat/tutorial-interactivo` | Merge en `develop` | Sí: «[Fusionar las dos]» |
| 4 | `e215099` | merge | `fix/reborde-botones-panel` | Merge en `develop` | Sí: «[Fusionar las dos]» |
| 5 | `21b916c` | feat | `feat/tutorial-interactivo` | «Seguir», «Atrás», foco que se desliza, mano en el asa; H3 cambiada (ADR-0126) | Sí: «[Commit, merge y rama nueva]» |
| 6 | `bde955f` | merge | `feat/tutorial-interactivo` | Merge en `develop` | Sí: el mismo |
| 7 | `3bb2c18` | feat | `feat/despejar-pantalla` | Despejar la pantalla, botón de ayuda, paso del ojo (RF-22, ADR-0127 a 0130) | Sí: «Sí, haz commit» |
| 8 | `c529fbc` | merge | `feat/despejar-pantalla` | Merge en `develop` | Sí: «Sí, merge» |
| 9 | `2cfc7ed` | docs | `feat/despejar-pantalla` | Cierre de sesión (RA-008, reanudar, prompts, antes de producción) | Sí: `/cerrar-sesion` |
| 10 | `e65d449` | chore | `feat/despejar-pantalla` | `AGENTS.md.symlink` y frases de la voz eco | No (tras el cierre) |
| 11 | `d859927` | merge | `feat/despejar-pantalla` | Merge en `develop` | No (tras el cierre) |
| 12 | `d1f858c` | chore | `chore/ignorar-inst-user-settings` | `inst_user_settings.tmp` en `.gitignore` (RA-008 n.º 20) | No (tras el cierre) |
| 13 | `2f0278b` | merge | `chore/ignorar-inst-user-settings` | Merge en `develop` y push | No (tras el cierre) |
| 14 | `59f6cb2` | docs | `docs/captura-foto-gps` | Sin `feat/captura-foto-gps` en local (ADR-0131) | Solo el cuerpo del commit: «a petición del usuario» (el borrado) |
| 15 | `c2eb196` | merge | `docs/captura-foto-gps` | Merge en `develop` (y subido: `origin/develop` = `c2eb196`) | No (tras el cierre) |

## Matriz

- **Casos:** cuántas veces se activó la regla en el rango (la unidad va en la evidencia: commits, ramas, ADR…).
- **Sí / No / ¿?:** casos en que se cumplió, en que no se cumplió y sin constancia.

### Reglas del agente (`docs/harness.md`)

| # | Regla | Casos | Sí | No | ¿? | Estado | Ahora | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **H1.** Ninguna decisión de diseño sin preguntar | 29 decisiones | 25 | 0 | 4 | Parcial | Parcial | 25 respuestas a opciones en prompts.md (18.2–18.4). RA-008 deja sin verificar 4 detalles que pudo decidir el agente: el rojo `#d32f2f`, el `azulOscuro` de ⋯ y «Despejar», el encogido al 40 % y los tiempos de la mano |
| 2 | **H2.** Nunca eliminar una pantalla | 4 commits que tocan `src/app/` | 4 | 0 | 0 | Funciona | Funciona | `git diff --diff-filter=D` en `src/app/`: ningún fichero borrado |
| 3 | **H3.** Rama nueva al empezar un desarrollo, no por petición dentro de uno; sin desarrollo abierto, rama nueva aunque parezca pequeño | 5 ramas | 5 | 0 | 0 | Funciona | Funciona | `feat/tutorial-interactivo` y `feat/despejar-pantalla`, al empezar cada desarrollo. `fix/reborde-botones-panel`, válida con la regla de entonces (ADR-0121); el problema que causó llevó a ADR-0126. `chore/ignorar-inst-user-settings` (08:51) y `docs/captura-foto-gps` (09:02), tras el cierre, sin desarrollo abierto: correctas según el usuario, que lo aclaró el 2026-12-01 (ADR-0133) |
| 4 | **H3.** Nunca trabajar directamente en `develop` | 15 commits | 15 | 0 | 0 | Funciona | Funciona | `git log --first-parent develop`: los 7 del rango son merges; ningún commit directo |
| 5 | **H3.** Merge con `git merge --no-ff` | 7 merges | 7 | 0 | 0 | Funciona | Funciona | Los 7 tienen dos padres |
| 6 | **H3.** Merge solo cuando lo pida el usuario, con `tsc`, lint y `npm test` antes | 7 merges | 4 | 0 | 3 | Parcial | Arreglada, sin probar | Con petición: `44f9c4b`, `e215099`, `bde955f` y `c529fbc`. Sin constancia: `d859927`, `2f0278b` y `c2eb196`. Pruebas: RA-008, limpias en `c529fbc`; hoy, limpias en `c2eb196` (fila 37) |
| 7 | **H3.** Un merge no cierra la rama | 2 ramas fusionadas dos veces | 2 | 0 | 0 | Funciona | Funciona | `feat/tutorial-interactivo` (`44f9c4b` y `bde955f`) y `feat/despejar-pantalla` (`c529fbc` y `d859927`) siguieron tras el primer merge |
| 8 | **H3.** Borrar la rama solo fusionada, con permiso y con `-d` | 5 ramas borradas | 4 | 0 | 1 | Parcial | Arreglada, sin probar | Las 5 puntas están en `develop` (compatible con `-d`). Permiso: `fix/reborde-botones-panel`, «[Sí, bórrala]»; `feat/tutorial-interactivo`, `chore/…` y `feat/despejar-pantalla`, «con permiso» según `reanudar-sesion.md`. Sin constancia: `docs/captura-foto-gps` (`reanudar-sesion.md` aún dice que está sin fusionar) |
| 9 | **H3.** Push solo cuando lo pida el usuario | 2 pushes | 0 | 0 | 2 | No verificable | Arreglada, sin probar | `origin/develop` = `c2eb196`. `reanudar-sesion.md` cita el push de `2f0278b`; el de `c2eb196` no consta en ningún sitio. Ningún prompt registrado |
| 10 | **H3.** Nada en GitHub (ni pull request ni borrar ramas) | 15 commits | 15 | 0 | 0 | Funciona | Funciona | En `origin`, solo `develop` y dos ramas viejas; ningún pull request nuevo |
| 11 | **H3.** Nombre de rama `tipo/descripcion`, en castellano, minúsculas y guiones | 5 ramas | 5 | 0 | 0 | Funciona | Funciona | Las 5 cumplen. Nota: `docs/captura-foto-gps` no dice lo que hace (borrar esa rama en local) |
| 12 | **H3.** El cierre, en la rama del desarrollo en marcha | 1 cierre | 1 | 0 | 0 | Funciona | Funciona | `2cfc7ed`, en `feat/despejar-pantalla` |
| 50 | **H4.** Ninguna referencia a una IA en lo que se entrega (commits, merges, código, textos ni documentación) | — (nueva, 2026-12-01) | — | — | — | — | Funciona | En los 15 commits no existía: 8 llevan `Co-Authored-By` y no se reescriben. Ahora: la atribución automática está desactivada en `.claude/settings.json` y en `~/.claude/settings.json` (`"attribution"` vacío, `sessionUrl: false`); lo escrito sin commit (ADR-0132, ADR-0133, esta matriz, `reanudar-sesion.md`) no dice quién lo escribió, solo cita la herramienta al describir su ajuste. Ningún commit todavía |

### Reglas del proyecto (`CLAUDE.md`, la skill `cerrar-sesion` y los `README.md` de `docs/`)

| # | Regla | Casos | Sí | No | ¿? | Estado | Ahora | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 13 | El PRD manda: un cambio de la app actualiza el fichero de su función | 4 commits feat/fix | 4 | 0 | 0 | Funciona | Funciona | `137fa53` (tutorial.md, ajustes.md, global-y-galeria.md, prd.md), `2d72114` (mapa.md), `21b916c` (tutorial.md) y `3bb2c18` (mapa.md, tutorial.md, prd.md). Ojo: el código no siempre cumple lo escrito (RA-008 n.º 2, escenario 4 de RF-21) |
| 14 | RF nuevo con escenarios y en las dos tablas de `docs/prd.md` | 2 RF | 2 | 0 | 0 | Funciona | Funciona | RF-21 y RF-22 en `prd.md:18`, `:26`, `:147` y `:148`; 21 escenarios «CUANDO» en `tutorial.md` y 13 en `mapa.md`; `npm test` lo comprueba y pasa |
| 15 | `docs/reanudar-sesion.md`, único fichero para retomar y al día | 4 (3 commits y el estado de hoy) | 3 | 1 | 0 | Parcial | Funciona | Reescrito en `2cfc7ed` y puesto al día en `d1f858c` y `59f6cb2`. Hoy está viejo: dice que `docs/captura-foto-gps` está sin fusionar (se fusionó en `c2eb196`) y lo deja como pendiente, y que `feat/despejar-pantalla` está borrada (existe y es la rama actual) |
| 16 | Cerrar la sesión con la skill `cerrar-sesion` | 1 cierre | 1 | 0 | 0 | Funciona | Funciona | `2cfc7ed`: RA-008 con su índice, `antes-de-produccion.md`, `reanudar-sesion.md` y `prompts.md` |
| 17 | `docs/prompts.md` con los prompts de la sesión, textuales | 15 commits | 9 | 0 | 6 | Parcial | Arreglada, sin probar | La sección 18 llega hasta `/cerrar-sesion`. Los 6 commits posteriores (`e65d449` a `c2eb196`) no tienen ningún prompt registrado: la regla solo se cumple al cerrar |
| 18 | Revisiones adversariales: una por fichero, índice y estado de cada hallazgo al arreglarlo | 3 (RA nueva y 2 arreglos) | 3 | 0 | 0 | Funciona | Funciona | RA-008 y su fila del índice; n.º 20 (`d1f858c`) y n.º 19 (`59f6cb2`) actualizados |
| 19 | Revisión de código y arquitectura: corregir desde la síntesis y poner al día «Estado de la corrección» | 0 | — | — | — | Sin uso | Sin uso | Ninguna revisión ni corrección en el rango (la vigente, n.º 2, del 2026-11-22: 0 de 41 corregidos). Mientras, `src/app/index.tsx` pasa de 4041 a 4391 líneas |
| 20 | `antes-de-produccion.md`: quitar lo arreglado y añadir lo nuevo al cerrar | 1 cierre | 1 | 0 | 0 | Funciona | Funciona | Filas 21 y 22 («Bloquea») y 23 y 24 («Grave») añadidas en `2cfc7ed`; nada de la lista se arregló en el rango |
| 21 | Problemas resueltos: buscar antes y crear su `P` al resolver uno nuevo | 2 problemas resueltos | 0 | 2 | 0 | **Falla** | Funciona | Ningún `P` nuevo (último, P31, del 2026-11-24). Resueltos sin `P`: el build del OPPO al que le faltaban módulos nativos y el tutorial que desapareció del móvil al cambiar de rama (prompts.md, 18.2). Un tercero («Se ha parado ahí, dejó de funcionar») quedó sin causa. Ahora: P33 y P34, creados el 2026-12-01; el tercero sigue sin `P` porque no se resolvió |
| 22 | Seguridad: al tocar permisos, almacenamiento, red, enlaces, notificaciones o dependencias, revisar su grupo MASVS y apuntar hallazgos | 1 commit | 0 | 1 | 0 | **Falla** | Funciona | `137fa53` cambia el flujo del permiso de la galería (`PermisoGaleria.tsx`, con la bienvenida delante) y guarda un ajuste nuevo. `docs/seguridad/` no se tocó en los 15 commits. RA-008 n.º 20 lo señala (pendiente) y el n.º 7 («no se sube nada», fila 22 de «Bloquea») es de PRIVACY y no tiene su `S`. Ahora: revisión por grupos del 2026-12-01 (PLATFORM, PRIVACY, STORAGE, NETWORK y CODE), con S25 y S26 |
| 23 | Seguridad: revisión completa cada 15 días como mucho | 1 | 1 | 0 | 0 | Funciona | Funciona | Última completa, 2026-11-27 (4 días) |
| 24 | Backlog: no implementar una idea sin que lo pida el usuario; al hacerla, estado «Hecha» con su ADR | 1 idea (T17) | 1 | 0 | 0 | Funciona | Funciona | El usuario lo pidió («Vamos a retomar esto»); T17, «Hecha en código, sin probar en el móvil» con ADR-0124 |
| 25 | Identificadores y comentarios en castellano | 4 commits de código | 4 | 0 | 0 | Funciona | Funciona | Muestra de nombres nuevos: `bordePanelMapa`, `bordeTutorial`, `fondoTutorial`, `rojoDespejada`, `barritaPanel`, `Salvavidas` |
| 26 | Textos solo en `src/textos/`, en los 7 idiomas; «spot» y «Global» sin traducir | 3 commits con textos | 3 | 0 | 0 | Funciona | Funciona | Los 3 tocan los 7 idiomas; ningún texto fijo en los `.tsx` añadidos; «spot» se mantiene en los 6 idiomas |
| 27 | Capas (ADR-0011): dominio puro y en la lista de `CLAUDE.md` | 1 fichero nuevo (`src/tutorial.ts`) | 1 | 1 | 0 | Parcial | Funciona | Es puro (ningún `import`), pero no está en la lista de capas de `CLAUDE.md` (RA-008 n.º 19, pendiente) |
| 28 | Botones con el borde azul oscuro común (`bordeBotonDe`) | 4 commits | 4 | 0 | 0 | Parcial | Funciona | En el código se cumple: `Tutorial.tsx` (7 usos), `Bienvenida.tsx` (2) e `index.tsx` (8). La excepción de ADR-0125 (reborde blanco en el panel) no está en `CLAUDE.md`, que sigue diciendo «todos los botones» |
| 29 | Colores por modo: nunca fijos; un color nuevo, en `Colores` con su valor claro y oscuro | 5 colores nuevos | 5 | 0 | 0 | Funciona | Funciona | Ningún color fijo fuera de `src/aspecto.ts`; los 5 nuevos tienen los dos valores |
| 30 | Iconos de acción sobre una imagen, con fondo de contraste | 0 | — | — | — | Sin uso | Sin uso | Ningún icono nuevo sobre fotos |
| 31 | `android/` nunca se edita a mano | 15 commits | 15 | 0 | 0 | Funciona | Funciona | Ningún fichero de `android/` |
| 32 | Parches de expo-image y expo-camera: revisarlos al actualizar | 0 | — | — | — | Sin uso | Sin uso | Ningún cambio de dependencias ni de `patches/` |
| 33 | Licencias de terceros: regenerarlas al cambiar dependencias | 0 | — | — | — | Sin uso | Sin uso | `package.json` sin cambios |
| 34 | Iconos por familia, nunca desde `@expo/vector-icons` | 3 imports nuevos | 3 | 0 | 0 | Funciona | Funciona | Los 3, por familia (`Ionicons` y `MaterialCommunityIcons`) |
| 35 | Cada decisión técnica, un ADR; sustitución en los dos sentidos e índice | 8 ADR (0124 a 0131) | 8 | 1 | 0 | Parcial | Funciona | Los 8 con estado, fecha y fila del índice; cada «Sustituye en parte a» tiene su inverso (0045, 0095, 0121, 0123, 0127). Falta: las «Cadenas de sustitución» del índice no recogen 0121→0123/0126/0131, 0127→0128/0129/0130 ni 0045→0125 (RA-008 n.º 19). Dudoso: `AGENTS.md.symlink` (`e65d449`) sin ADR |
| 36 | Los ADR no se borran ni se reescriben: si una decisión cambia, ADR nuevo | 6 ADR aceptados que se tocan después | 5 | 1 | 0 | **Falla** | Funciona | Bien: 0045, 0095, 0121, 0123 y 0127, solo su estado. Mal: ADR-0124, ya fusionado en `44f9c4b`, se reescribió en `21b916c` (por ejemplo, al acabar una parte, «vuelve el panel a su alto» pasa a «pliega el panel», y se le añaden decisiones nuevas) sin ADR nuevo |
| 37 | `npx tsc --noEmit`, `npx expo lint` y `npm test` antes de dar algo por terminado | 2 comprobaciones | 2 | 0 | 0 | Funciona | Funciona | RA-008 en `c529fbc`; y hoy, sobre una copia limpia de `c2eb196`: `tsc` sin errores, lint sin errores y 313 de 313 pruebas (83 grupos) |
| 38 | Commit solo cuando lo pida el usuario | 8 commits | 3 | 0 | 5 | Parcial | Arreglada, sin probar | Con petición: `21b916c`, `3bb2c18` y `2cfc7ed`. Sin constancia: `137fa53`, `2d72114` y los 3 posteriores al cierre |
| 39 | Los mensajes terminan con `Co-Authored-By` | 15 commits | 8 | 7 | 0 | Parcial | Sustituida (fila 50) | Los 8 commits normales, sí; los 7 merges, no (llevan el mensaje por defecto de git). La regla no decía si incluía los merges. **Desde el 2026-12-01 la sustituye H4: nunca `Co-Authored-By` ni ninguna referencia a una IA** (los commits anteriores no se reescriben) |
| 40 | Mensajes de commit en castellano, con `tipo:` y un cuerpo con qué y por qué | 8 commits | 8 | 0 | 0 | Funciona | Funciona | `feat:`, `fix:`, `docs:` y `chore:`; todos con cuerpo |
| 41 | Nunca secretos, `.env*` ni `inst_user_settings.tmp` en un commit | 15 commits | 15 | 0 | 0 | Funciona | Funciona | Ningún token ni *client secret* en los diffs; `inst_user_settings.tmp` nunca se subió y ahora está en `.gitignore` |
| 42 | En PowerShell, `git commit -F <fichero>` | — | — | — | — | No verificable | No verificable | No deja huella |
| 43 | No hacer capturas de pantalla del móvil del usuario | — | — | — | — | No verificable | No verificable | No deja huella en git |
| 44 | Medir memoria y rendimiento con el JavaScript de producción | 0 | — | — | — | Sin uso | Sin uso | No se midió nada en el rango |
| 45 | Compilar lo nativo fuera de Documentos (`C:\Users\torog\daspot-compilar`) | — | — | — | — | No verificable | No verificable | Hubo un build nuevo en el OPPO (prompts.md, 18.2), pero no consta dónde se compiló |

### Reglas de Expo (`AGENTS.md`)

| # | Regla | Casos | Sí | No | ¿? | Estado | Ahora | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 46 | Expo Router: las rutas en `src/app/`, el resto fuera | 4 commits | 4 | 0 | 0 | Funciona | Funciona | Los ficheros nuevos (`Bienvenida.tsx`, `Tutorial.tsx`, `Salvavidas.tsx`, `tutorial.ts`), fuera de `src/app/` |
| 47 | Leer la documentación de Expo de la versión antes de tocar una API | — | — | — | — | No verificable | No verificable | No deja huella |
| 48 | Dependencias con `npx expo install` | 0 | — | — | — | Sin uso | Sin uso | Ninguna dependencia nueva |

### Reglas del usuario (`CLAUDE.md` global)

| # | Regla | Casos | Sí | No | ¿? | Estado | Ahora | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 49 | Responder siempre en castellano, de forma concisa | 15 commits | 15 | 0 | 0 | Funciona | Funciona | Lo que se puede ver (commits y documentación) está en castellano; las respuestas de la conversación no quedan en git |

## Reglas que fallan: qué pasó y por qué

### 1. Problemas resueltos sin su fichero (fila 21)

- **Qué pasó:** se resolvieron dos fallos (el build del OPPO sin módulos nativos y el tutorial que desapareció al cambiar de rama) y ninguno tiene su `P`.
- **Por qué:** la regla solo está en `CLAUDE.md` y depende de que el agente se acuerde en el momento. La skill `cerrar-sesion` no tiene ningún paso que pregunte «¿se resolvió algún fallo?», y no está definido qué cuenta como «problema» (los de pasada, que se arreglan en un minuto, se escapan).

### 2. Seguridad al tocar permisos o almacenamiento (fila 22)

- **Qué pasó:** `137fa53` cambia cuándo y cómo se pide el permiso de la galería y guarda un ajuste nuevo; no se revisó su grupo MASVS (PLATFORM y PRIVACY) ni se abrió ningún `S`. RA-008 lo vio (n.º 20), pero sigue pendiente, y el n.º 7 (la promesa falsa «no se sube nada», que bloquea la publicación) no tiene su `S`.
- **Por qué:** igual que la anterior, depende de la memoria del agente. Nada lo comprueba: ni `npm test` ni la skill `cerrar-sesion` miran si los ficheros sensibles cambiaron sin que cambiara `docs/seguridad/`.

### 3. ADR reescrito en vez de sustituido (fila 36)

- **Qué pasó:** ADR-0124 se aceptó y se fusionó en `develop` (`44f9c4b`) y, en `21b916c`, se cambió por dentro (decisiones nuevas y alguna cambiada) en lugar de crear un ADR que lo sustituya en parte.
- **Por qué:** **hueco en la regla.** Mientras el desarrollo sigue abierto, el agente trata su ADR como un documento vivo. La regla no dice si un ADR se puede ampliar mientras dura su desarrollo, ni si el merge lo congela.

### Debilidad común: lo que pasa después del cierre no se registra (filas 6, 8, 9, 17 y 38)

Los prompts se añaden a `docs/prompts.md` solo al cerrar la sesión. Los 6 commits posteriores al cierre (3 commits, 3 merges, 2 pushes y el borrado de 2 ramas) no tienen ningún rastro de que el usuario los pidiera. Las reglas «commit, merge, push y borrar solo cuando lo pida el usuario» **no se pueden comprobar** para esa parte. Puede que se cumplieran, pero no hay prueba.

### Reglas escritas que se han quedado viejas (filas 15, 27, 28, 35 y 39)

Arregladas el 2026-12-01 (ver «Estado tras los cambios»). En los 15 commits, el código las cumplía, pero el texto no reflejaba lo decidido:

- `CLAUDE.md` no lista `src/tutorial.ts` en las capas y no recoge la excepción del borde de ADR-0125;
- las «Cadenas de sustitución» del índice de ADR no recogen las 3 últimas;
- `reanudar-sesion.md` describe un estado de las ramas que ya no es el de hoy;
- no está claro si `Co-Authored-By` aplica a los merges.

## Lo que se aplicó (2026-12-01, ADR-0133)

Decidido por el usuario, sin commit todavía (en `feat/despejar-pantalla`):

| Para | Qué se cambió | Dónde |
| --- | --- | --- |
| H3, sin desarrollo abierto | Toda petición que vaya a acabar en commit abre una rama nueva, aunque parezca pequeña | `docs/harness.md` (H3), `CLAUDE.md` (Git) |
| Falla 1 (problemas resueltos) | El cierre repasa los fallos resueltos en la sesión, también los de pasada, y crea su `P` (o dice que no hubo) | Skill `cerrar-sesion` (paso 4), `CLAUDE.md`, `docs/problemas-resueltos/README.md` |
| Falla 2 (seguridad) | El cierre lista los ficheros sensibles cambiados; si `docs/seguridad/owasp/` no cambió, lo apunta, abre un `S` si hace falta y propone `/revision-seguridad` | Skill `cerrar-sesion` (paso 4), `CLAUDE.md`, `docs/seguridad/owasp/README.md` |
| Falla 3 (ADR) | Un ADR se congela con su primer merge en `develop`; después, solo cambia su estado | `docs/adr/README.md`, `CLAUDE.md` |
| Registro tras el cierre | La frase del usuario de cada commit, merge, push o borrado de rama va a `prompts.md` en el momento | `docs/harness.md` (H3, paso 8), `CLAUDE.md`, skill `cerrar-sesion` (paso 6) |
| Atribución | **H4, nueva:** nunca `Co-Authored-By` ni ninguna referencia a una IA o un modelo, en commits, merges, código, textos ni documentación | `docs/harness.md` (H4), `CLAUDE.md`, skill `cerrar-sesion` (paso 2); atribución automática desactivada en `.claude/settings.json` y en `~/.claude/settings.json` |
| Reglas viejas | `CLAUDE.md`: `src/tutorial.ts` en las capas, la excepción de ADR-0125 y la línea mal formada de Git. Índice de ADR: cadenas de ramas, de despejar la pantalla y de 0045→0125. `reanudar-sesion.md`: ramas al día. `compilar-android.md`: «una rama por desarrollo» | Esos ficheros; RA-008 n.º 19, al día |

## Estado tras los cambios (2026-12-01)

Comprobado sobre el árbol de trabajo de `feat/despejar-pantalla`, sin commit. Solo las filas que cambian; las demás siguen igual (columna «Ahora»).

| # | Regla | Antes | Ahora | Por qué |
| --- | --- | --- | --- | --- |
| 6 | Merge solo cuando lo pida el usuario | Parcial | Arreglada, sin probar | La frase del usuario va a `prompts.md` en el momento (H3, paso 8). No ha habido ningún merge desde entonces. Los 3 de antes siguen sin constancia |
| 8 | Borrar la rama con permiso | Parcial | Arreglada, sin probar | Igual. `reanudar-sesion.md` ya dice que `docs/captura-foto-gps` se fusionó y se borró, y que de su borrado no consta el permiso |
| 9 | Push solo cuando lo pida el usuario | No verificable | Arreglada, sin probar | Con la constancia en el momento, un push ya deja huella en `prompts.md`. Ningún push desde entonces |
| 15 | `reanudar-sesion.md` al día | Parcial | Funciona | Dice el estado real: `docs/captura-foto-gps` fusionada y borrada, `feat/despejar-pantalla` creada otra vez desde `c2eb196`, con ADR-0132 y ADR-0133 sin commit, y `origin/develop` = `c2eb196` |
| 17 | `prompts.md` con los prompts textuales | Parcial | Arreglada, sin probar | Constancia en el momento y, al cerrar, el paso 6 de `cerrar-sesion` añade los que falten o apunta que faltan. Ningún caso todavía. **Los 6 commits de después del cierre siguen sin prompt** |
| 21 | Problemas resueltos con su `P` | Falla | Funciona | El cierre ya los repasa (paso 4), y los dos que faltaban están creados: [P33](https://github.com/palices/daspot/blob/develop/docs/problemas-resueltos/P33-falta-un-modulo-nativo-en-la-version-de-desarrollo.md) (`Cannot find native module 'ExpoTaskManager'`: el OPPO tenía la versión de desarrollo del 2026-11-11, y `expo-task-manager` entró el 2026-11-17) y [P34](https://github.com/palices/daspot/blob/develop/docs/problemas-resueltos/P34-el-tutorial-desaparece-al-cambiar-de-rama.md) (el tutorial desapareció al pasar a una rama sin él). La otra sesión creó además P32 (el asa que temblaba), con ADR-0132 |
| 22 | Seguridad al tocar lo sensible | Falla | Funciona | El cierre ya lista los ficheros sensibles (paso 4), y la revisión que faltaba está hecha: `/revision-seguridad` por grupos (PLATFORM, PRIVACY, STORAGE, NETWORK y CODE) sobre `c2eb196` más lo sin commit, con fila en el «Historial de revisiones» y los 5 grupos con fecha de hoy. Hallazgos nuevos: [S25](https://github.com/palices/daspot/blob/develop/docs/seguridad/owasp/hallazgos/S25-la-bienvenida-dice-que-no-se-sube-nada.md) (la promesa «no se sube nada», el `S` que le faltaba a RA-008 n.º 7) y [S26](https://github.com/palices/daspot/blob/develop/docs/seguridad/owasp/hallazgos/S26-el-tutorial-lleva-al-aviso-de-cerca.md) (el tutorial lleva al aviso de Cerca). S6 crece (`cross-spawn`, solo en las herramientas del PC). La tabla de la skill `revision-seguridad` recoge ya `PermisoGaleria.tsx`, `Bienvenida.tsx` y `Tutorial.tsx` |
| 27 | Capas en `CLAUDE.md` | Parcial | Funciona | `src/tutorial.ts` está en la lista del dominio |
| 28 | Borde común de los botones | Parcial | Funciona | `CLAUDE.md` recoge la excepción de ADR-0125 (`colores.bordePanelMapa`) |
| 35 | ADR e índice | Parcial | Funciona | Las «Cadenas de sustitución» recogen 0045→0125, despejar la pantalla (0127→0132) y ramas (0121→0133). ADR-0132 y ADR-0133, con su fila. Sigue la duda de `AGENTS.md.symlink` sin ADR |
| 36 | Los ADR no se reescriben | Falla | Funciona | La regla ya dice cuándo se congela un ADR (con su primer merge). En el árbol se tocan 6 ADR ya fusionados (0120 y 0126 a 0130) y solo cambia su estado: `git diff develop` no da ninguna otra línea. ADR-0124 sigue como quedó en `21b916c` (la historia no se reescribe) |
| 38 | Commit solo cuando lo pida el usuario | Parcial | Arreglada, sin probar | Igual que la 6. Ningún commit desde entonces |
| 39 | `Co-Authored-By` al final | Parcial | Sustituida | La sustituye H4 (fila 50) |
| 50 | **H4.** Ninguna referencia a una IA | — | Funciona | Regla nueva. Atribución automática desactivada en los dos ajustes; lo escrito sin commit no dice quién lo escribió |

**Queda pendiente** (ninguna falla ya):

- **fila 17:** los prompts de los 6 commits de después del cierre: el próximo cierre los añade si constan, o apunta que faltan;
- **«Arreglada, sin probar»** (filas 6, 8, 9, 17 y 38): se darán por buenas con el primer commit, merge, push o borrado de rama que deje su frase en `prompts.md`.

## Cómo repetir esta matriz

```bash
git log -15 --format='%h|%ad|%P|%s' --date=iso develop       # los 15 commits y sus padres
git log --first-parent --format='%h %P' -15 develop           # ¿algún commit directo en develop?
git diff --name-only <primero>^..<último> -- docs/seguridad docs/problemas-resueltos src/app android package.json
git diff <primero>^..<último> -- 'src/**/*.tsx' ':!src/aspecto.ts' | grep -E '^\+' | grep -E '#[0-9a-fA-F]{3,8}|rgba?\('
for c in $(git log -15 --format=%h develop); do git log -1 --format=%B $c | grep -c -i -E 'co-authored|claude|anthropic|generated with'; done   # H4: debe dar 0 desde el 2026-12-01
git rev-parse --short origin/develop                          # ¿qué se subió?
git diff -U0 develop --diff-filter=M -- docs/adr ':!docs/adr/README.md' | grep -E '^[+-]' | grep -v -E '^(\+\+\+|---)|Estado:'   # ADR ya fusionados: solo cambia su estado (debe salir vacío)
grep -c '"sessionUrl": false' .claude/settings.json ~/.claude/settings.json   # H4: atribución desactivada (1 en cada uno)
ls docs/problemas-resueltos | sort -V | tail -2               # ¿P nuevo tras resolver un fallo?
```

Y, para la trazabilidad, la sección más reciente de `docs/prompts.md` frente a cada commit, merge, push y borrado de rama.
