# Antes de publicar: lista de seguridad

Esta lista resume las comprobaciones del origen que pueden bloquear una release. La marco para cada versión y dejo el resultado en el registro de [antes de producción](../../antes-de-produccion.md).

## Firma y compilación

- [ ] La release usa una clave propia y `apksigner verify --print-certs` muestra el certificado correcto.
- [ ] R8 está activo y guardo el `mapping.txt` de la versión.
- [ ] No quedan rutas de prueba, `__DEV__`, registros de desarrollo ni menú de `expo-dev-client`.
- [ ] No se empaquetan metadatos de ML Kit que la app no necesita.

## Android

- [ ] He decidido qué entra en la copia de seguridad y he revisado `allowBackup`.
- [ ] Los permisos del APK están justificados y no hay tráfico en claro en release.
- [ ] Solo está exportada la actividad necesaria y los esquemas `daspot://` están revisados.
- [ ] Un deep link o un acceso rápido externo no puede abrir la SpotCam, empezar una marcha ni ejecutar una acción sin confirmación.
- [ ] `targetSdk` y `minSdk` están decididos para la publicación.

## Dependencias y privacidad

- [ ] `npm audit --omit=dev` no deja avisos altos o críticos sin decisión.
- [ ] Firebase y Play Services solo están si se usan y se explican en la ficha.
- [ ] La política de privacidad está publicada y coincide con lo que hace la app.
- [ ] Cerca explica sus destinos y se puede retirar el consentimiento.
- [ ] La ficha de Google Play refleja ubicación, fotos, mapa, Cerca y PDF.

## Pruebas rápidas

- [ ] Pruebo enlaces con parámetros inesperados.
- [ ] Reviso la pantalla bloqueada y sus botones con una marcha activa.
- [ ] Compruebo que los logs de release no muestran nombres de spots ni coordenadas.

| Fecha | Versión | Resultado | Pendiente |
| --- | --- | --- | --- |
| — | — | — | — |
