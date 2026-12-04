# ADR-0008: Development build compilado en local con Android Studio

- **Estado:** Aceptada
- **Fecha:** 2026-11-10
- **Sustituye a:** [ADR-0002](https://github.com/palices/daspot/blob/develop/docs/adr/0002-probar-con-expo-go.md)

## Contexto

Expo Go para Android no tiene acceso a la galería, y la app la necesita ([ADR-0006](0006-leer-galeria-sin-copiar.md)). Hace falta una versión propia de la app con sus módulos nativos y permisos.

## Decisión

- Usar un **development build** (`expo-dev-client`) **compilado en local**:
  - Android Studio solo para instalar el SDK (el JDK 21 ya estaba en el equipo).
  - `npx expo prebuild` genera `android/`, que no se edita a mano y está en `.gitignore`.
  - Gradle `app:assembleDebug` para `arm64-v8a`.
  - Se instala con `adb install`.
- En el día a día:
  - `npx expo start` sirve el código y se recarga en vivo.
  - Con cable, `adb reverse tcp:8081 tcp:8081` y el enlace `exp+<scheme>://expo-development-client/?url=http://localhost:8081` abren la app conectada a Metro.
- Solo se recompila al cambiar módulos nativos, permisos o `app.json`.

## Alternativas consideradas

- **EAS Build en la nube:** sin instalar nada pesado, pero con cuenta de Expo y subiendo el código a sus servidores. El usuario eligió la compilación local.

## Consecuencias

- La primera compilación tardó unos 10 minutos; las siguientes, entre 2 y 7.
- En Windows hizo falta resolver el límite de 260 caracteres en las rutas ([ADR-0009](https://github.com/palices/daspot/blob/develop/docs/adr/0009-rutas-largas-en-windows.md)).
- Instalar exige depuración USB en el móvil:
  - en Samsung, desactivar el Bloqueador automático, que puede reactivarse solo;
  - en OPPO (ColorOS), activar la depuración y el modo "Transferencia de archivos".
- El móvil debe tener la fecha correcta: con la fecha mal, fallan los certificados HTTPS del mapa y las fotos se guardan con fecha errónea.
- Metro puede quedarse colgado tras un fallo nativo (pantalla en blanco); se arregla reiniciándolo con `npx expo start -c`.
- Lo que se prueba así es una versión de desarrollo, más lenta que una release ([ADR-0022](0022-mantener-react-native.md)).

