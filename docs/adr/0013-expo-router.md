# ADR-0013: Navegación con Expo Router

- **Estado:** Aceptada
- **Fecha:** 2026-11-11

## Contexto

La app pasó de una sola pantalla a varias: lista de spots, spot, alta y edición, y mapa. `AGENTS.md` pide Expo Router para toda la navegación.

## Decisión

- **Expo Router** con `"main": "expo-router/entry"` y las rutas en `src/app/`:
  - `/`: Mis spots;
  - `/spot/[id]`: un spot, con `id = global` para Global;
  - `/spot/editar`: alta y edición, como modal;
  - `/mapa`: el visor de mapa.
- `_layout.tsx` monta los proveedores (zona segura, SQLite, permiso de galería, importación) y un `Stack` sin cabecera.
- Las pantallas recargan sus datos con `useFocusEffect` al recibir el foco.
- Esquema de enlaces en `app.json` (hoy `daspot`).

## Consecuencias

- Trae módulos nativos (`react-native-screens`): hubo que recompilar.
- `npm` exigía `react-dom` como dependencia par de Expo Router para web: se instaló la versión que corresponde a React 19.3.0 ([ADR-0021](https://github.com/palices/daspot/blob/develop/docs/adr/0021-calidad-tipos-lint-y-pruebas.md)).
- Se eliminaron `App.tsx` e `index.ts`.
- El botón de volver se cambió después por uno de inicio ([ADR-0018](https://github.com/palices/daspot/blob/develop/docs/adr/0018-boton-de-inicio.md)).

