# ADR-0133: Reglas que fallaban en la matriz de seguridad

- **Estado:** Aceptada
- **Fecha:** 2026-12-01
- **Amplía:** [ADR-0126](https://github.com/palices/daspot/blob/develop/docs/adr/0126-una-rama-por-desarrollo-no-por-peticion.md) (sin desarrollo abierto, rama nueva; constancia de lo que pide el usuario) y [ADR-0120](https://github.com/palices/daspot/blob/develop/docs/adr/0120-revision-de-seguridad-cada-15-dias.md) (el cierre de sesión comprueba si se tocó algo de seguridad sin revisarlo)
- **Reglas del harness:** H3 (ampliada) y H4 (nueva), en `docs/harness.md`
- **Origen:** [`docs/matriz_seguridad.md`](../matriz_seguridad.md)

## Contexto

La matriz de seguridad del 2026-12-01 comprobó las 49 reglas escritas del proyecto en los últimos 15 commits (`ca4c8db..c2eb196`). Salieron cuatro que fallaban y una debilidad común:

- **H3:** tras el cierre, dos peticiones pequeñas abrieron dos ramas (`chore/ignorar-inst-user-settings` y `docs/captura-foto-gps`), y la regla no decía qué hacer cuando no hay un desarrollo abierto;
- **problemas resueltos:** se resolvieron dos fallos y no se creó ningún `P`;
- **seguridad:** `137fa53` cambió el flujo del permiso de la galería y `docs/seguridad/` no se tocó;
- **ADR:** ADR-0124, ya fusionado en `develop`, se reescribió por dentro en `21b916c` en vez de crear un ADR nuevo;
- **constancia:** los prompts solo se guardaban al cerrar la sesión. De los 6 commits posteriores al cierre no quedaba ningún rastro de que el usuario pidiera esos commits, merges, pushes y borrados de ramas.

Además, la regla de terminar los commits con `Co-Authored-By` no decía si valía para los merges.

## Decisión

1. **Sin desarrollo abierto** (por ejemplo, tras cerrar la sesión), toda petición que vaya a acabar en commit abre **una rama nueva** desde `develop`, aunque parezca pequeña (H3). Decidido por el usuario: «nunca se sabe si va a ser pequeño o no». Con esto, las dos ramas de después del cierre cumplían la regla.
2. **Constancia en el momento:** cada vez que el usuario pide un commit, un merge, un push o borrar una rama, su frase, textual, se añade **en ese momento** a la sección en curso de `docs/prompts.md` (H3, paso 8). El cierre no la repite.
3. **El cierre de sesión repasa dos reglas que se olvidaban** (skill `cerrar-sesion`, paso 4):
   - los fallos resueltos en la sesión, también los de pasada, y crea su `P`;
   - los ficheros cambiados que tocan permisos, almacenamiento, red, enlaces, notificaciones o dependencias. Si `docs/seguridad/owasp/` no cambió, lo apunta en «Pendiente», abre un `S` si ya es un riesgo concreto y propone `/revision-seguridad`, sin lanzarla.
4. **Un ADR queda congelado desde su primer merge en `develop`.** Hasta entonces se puede completar; después, solo cambia su estado, y cualquier cambio de la decisión es un ADR nuevo.
5. **Ninguna referencia a una IA** (H4): ni `Co-Authored-By` ni ninguna otra referencia a que el contenido lo ha generado o propuesto una IA o un modelo, en commits, merges, pull requests, código, textos de la app ni documentación, aunque la herramienta lo pida. Decidido por el usuario: «Nunca poner Co-Authored ni ninguna referencia a que el contenido ha sido generado o propuesto por una IA o modelo. Esto debe ser una regla.». Sustituye la línea de `CLAUDE.md` que pedía terminar los mensajes con `Co-Authored-By`. Para que la herramienta no la añada sola, la atribución automática de Claude Code se desactiva con `"attribution": {"commit": "", "pr": "", "sessionUrl": false}` en `.claude/settings.json` del proyecto y en los ajustes globales del usuario (`~/.claude/settings.json`). Decidido por el usuario: «Hazlo en los dos sitios».

## Alternativas consideradas

- **Peticiones sueltas en la rama del último desarrollo, si sigue abierto:** descartada por el usuario; no se sabe de antemano si algo será pequeño.
- **Una sola rama del día para todo lo suelto (`chore/sueltas-<fecha>`):** igual.
- **Un script `npm run comprobar:seguridad`, además del paso del cierre:** descartado por el usuario; basta con el paso del cierre.
- **La frase del usuario en el cuerpo de cada commit o merge:** descartada por el usuario; `prompts.md` ya es el sitio de los prompts.
- **`Co-Authored-By` también en los merges:** descartada por el usuario, que no quiere ninguna atribución.
- **Una prueba en `npm test` que vigile `docs/seguridad/`:** las pruebas no conocen el rango de la sesión y fallarían sin motivo.

## Consecuencias

- Lo que pasa después del cierre queda registrado, y la matriz se puede repetir con datos completos.
- El cierre tiene un paso más (el 4) y los siguientes cambian de número (reanudar, prompts, commit e informe pasan a 5, 6 y 7).
- Los commits anteriores llevan `Co-Authored-By`; no se reescriben, porque cambiaría la historia ya subida.
- Con la atribución desactivada en los ajustes, la herramienta deja de pedir la línea; el ajuste del proyecto va en git, y el global queda fuera del repositorio (si se pierde, la regla H4 sigue mandando).
- Los ficheros que describen el proceso (harness, `CLAUDE.md`, skills y agentes) siguen nombrando al agente: son instrucciones, no autoría.
- **Pendiente:**
  - ~~los dos `P` que faltan de la sesión anterior~~: hechos el 2026-12-01, [P33](https://github.com/palices/daspot/blob/develop/docs/problemas-resueltos/P33-falta-un-modulo-nativo-en-la-version-de-desarrollo.md) (el build del OPPO sin módulos nativos) y [P34](https://github.com/palices/daspot/blob/develop/docs/problemas-resueltos/P34-el-tutorial-desaparece-al-cambiar-de-rama.md) (el tutorial que desapareció del móvil al cambiar de rama);
  - ~~la revisión OWASP del nuevo flujo del permiso de la galería (RA-008, n.º 20)~~: hecha el 2026-12-01 con `/revision-seguridad`, por grupos (PLATFORM, PRIVACY, STORAGE, NETWORK y CODE); dio [S25](https://github.com/palices/daspot/blob/develop/docs/seguridad/owasp/hallazgos/S25-la-bienvenida-dice-que-no-se-sube-nada.md) y [S26](https://github.com/palices/daspot/blob/develop/docs/seguridad/owasp/hallazgos/S26-el-tutorial-lleva-al-aviso-de-cerca.md), pendientes de decisión del usuario.
