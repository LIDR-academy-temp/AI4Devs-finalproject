# ADR-0001: Expo (React Native) con TypeScript como stack de la app

- **Estado:** Aceptada
- **Fecha:** 2026-11-10

## Contexto

La app necesita geolocalizar, hacer y leer fotos, y funcionar en Android e iOS (el PRD pide iOS 16+ y Android 10+). Se desarrolla en Windows, sin Mac, y hay que probarla en un móvil real desde el principio.

## Decisión

Usar **Expo** (SDK 58) con **React Native 0.88** y **TypeScript**, partiendo de la plantilla `blank-typescript`. La parte nativa la aportan los módulos de Expo y las librerías; el código propio es TypeScript.

## Alternativas consideradas

- **Flutter:** igual de válido en Android, pero instalar en un iPhone exige Mac o compilar en la nube.
- **App web (PWA):** la más sencilla, pero sin GPS en segundo plano, peor offline en iOS y con HTTPS obligatorio para probar en el móvil.
- **Kotlin o Java nativos:** solo Android; habría que escribir otra app en Swift para iOS. Se reevaluó más tarde por rendimiento (ver [ADR-0022](0022-mantener-react-native.md)).

## Consecuencias

- Un solo código para Android e iOS; iOS se puede compilar en la nube con EAS sin Mac.
- Las APIs de Expo cambian entre versiones: se consulta siempre la documentación de la versión instalada (regla de `AGENTS.md`).
- Los módulos nativos que no trae Expo Go obligan a usar un development build ([ADR-0008](0008-development-build-local.md)).

