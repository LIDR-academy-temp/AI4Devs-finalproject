# Proposal

## Why

La entrega final vence el 9 de diciembre de 2026 y pide una aplicación llave en mano, documentada como para un cliente. El producto está completo y el pipeline, en verde. Lo que falta es poner la documentación de la entrega al día y presentarla:

- **El README describe la Entrega 2.** Su encabezado dice «Estado de este documento (Entrega 2…)». Además:
  - promete una validación agronómica «prevista para la Entrega 3» que no se hizo;
  - advierte sobre el sensor de humedad a 2 m de INTA Pergamino, que el responsable confirmó normalizado el 2 de diciembre;
  - no menciona la entrega final entre sus pull requests.
- **`prompts.md` se quedó en D3**, el 3 de noviembre. Falta todo lo posterior: D4, D5, el administrador de SAT2, los históricos sin huecos, D7, el monitoreo y la salud de la estación, el aislamiento del `.env` y el manual de operación.
- **Falta comprobar la instalación limpia de punta a punta** con el estado final, y presentar la entrega a los mentores.

El 2 de diciembre de 2026 el responsable decidió:

- **Pull request:** actualizar el PR 14, que sale de la misma rama, en lugar de abrir uno nuevo.
- **Visibilidad:** el repositorio sigue público hasta la evaluación. Un fork no puede pasar a privado sin desvincularse, lo que cerraría el PR, y una organización no puede invitarse como colaboradora de un repositorio personal. La copia privada se arma después.
- **Validación agronómica:** pasa a la evolución futura, sin fecha.

## What Changes

- **README para la entrega final:**
  - el encabezado de estado;
  - la validación agronómica pasa a la sección 1.6;
  - la situación actual de la estación real;
  - el pull request de la entrega final en la sección 7;
  - el resultado de la última ejecución de las pruebas.
- **`prompts.md` al día**, desde D4 hasta el manual de operación, con los prompts reales del responsable y con el mismo formato de las secciones anteriores.
- **Instalación limpia:** el responsable sigue la guía de instalación y el simulacro de respaldo del manual en un ambiente limpio, sin el bloqueo de DNS de su proveedor. Comprueba la entrega llave en mano y cierra la tarea 5.2 del manual.
- **Presentación:**
  - el PR 14 pasa a llamarse «Entrega final» y su descripción se reescribe;
  - se confirma qué controles corren en el repositorio de LIDR y se atienden los comentarios de Copilot;
  - el responsable avisa a los mentores cerca del 9 de diciembre.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

Ninguna. Es un cambio de documentación y entrega, sin comportamiento nuevo (`skip_specs: true`).

## Impact

- `readme.md`, `prompts.md` y `docs/plan/hoja-de-ruta-entrega-final.md`.
- El título y la descripción del PR 14 en `LIDR-academy-temp/AI4Devs-finalproject`: solo con la aprobación explícita del responsable, y conservando el contacto que él mismo escribió.
- Ningún cambio de código, API ni modelo de datos.
