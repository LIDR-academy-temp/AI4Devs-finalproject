# Alcance y modelo de amenazas

## Qué se protege

- Coordenadas de spots, rutas y fotos.
- Recorridos de «Sígueme» y sus horas.
- Estado de una marcha en curso.
- Fotos, vídeos, nombres de spots y el PDF que el usuario comparte.
- Tokens y configuración de servicios externos que el usuario decida conectar.
- Integridad del APK y la clave con la que se firma.

La app no tiene servidor propio en el alcance actual. Guarda la información principal en SQLite, usa el almacén seguro para secretos y lee la galería sin duplicar sus archivos.

## Qué sale del móvil

| Función | Destino o condición |
| --- | --- |
| Mapa base | Proveedor de teselas |
| Cerca | Fuentes abiertas y Mapillary, después de aceptar su aviso |
| Búsqueda o edición de dirección | Geocodificador del sistema |
| Localizadores GPS | Servidor Traccar elegido por el usuario, mientras esa función esté en alcance |
| PDF | Solo cuando el usuario decide compartirlo |

La pantalla de privacidad debe explicar estos destinos y permitir retirar el aviso de Cerca.

## Quién puede atacar

| Actor | Ejemplo |
| --- | --- |
| Alguien con el móvil bloqueado | Ve una notificación con el nombre de un spot |
| Otra app instalada | Abre un enlace `daspot://` o manda un intent con parámetros inesperados |
| Una página web | Intenta abrir un deep link |
| Proveedor de red o de mapas | Puede inferir la zona consultada y la IP |
| Dependencia comprometida | Introduce un fallo en la cadena de suministro |

El móvil rooteado, el malware con permisos de sistema y el servidor propio quedan fuera del nivel MAS-L1 actual; si aparece backend, el modelo se amplía antes de programarlo.

## Superficies que reviso

- Deep links y actividad exportada.
- Accesos rápidos del icono y botones de notificación.
- Galería, EXIF y cachés de fotos.
- Red del mapa, Cerca, geocodificador y servicios externos.
- SQLite, copias de Android y almacén seguro.
- Manifiesto, permisos, firma y configuración de release.

## Amenazas principales

| Tipo | Ejemplo |
| --- | --- |
| Revelación | Notificaciones, teselas, Cerca o PDF revelan una zona o una rutina |
| Manipulación | Un enlace o un intent intenta abrir una cámara, iniciar una marcha o descargar una URL no permitida |
| Suplantación | Un token de un servicio externo permite consultar posiciones de otra persona |
| Cadena de suministro | Una dependencia vulnerable llega a la release |
| Elevación | Una configuración de Android deja una superficie abierta de más |

Cada caso se convierte en hallazgo con evidencia y se enlaza desde la lista de antes de producción.
