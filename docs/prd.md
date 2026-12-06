# PRD MVP — DaSpot

> **Adaptación para esta entrega, 3 de diciembre de 2026.** He actualizado la descripción del público y los ejemplos para que reflejen DaSpot como proyecto de lugares, eventos y rutas, siguiendo la aclaración actual y ADR-0017. El PRD de origen conservaba una propuesta de beta centrada en pesca que ya no representa el enfoque del proyecto. También he marcado como pendientes las mini webs y retirado la estimación antigua que suponía trabajar sin cámara propia. El resto conserva los requisitos y estados del documento de origen; las discrepancias técnicas se explican en la memoria. No he modificado el repositorio de origen.

Fecha: 2026-11-11 · Autor: @Dyoser · Documento vivo: https://claude.ai/artifact/5WPgpFxputNzxAXuCd7du1

**El PRD manda** (desde el 2026-11-16): la app se construye según este documento. Si el código no lo cumple, se corrige el código; si se decide algo que lo contradice, primero se actualiza el PRD y después el código.

Con DaSpot puede organizar fotos y vídeos alrededor de lugares, eventos y rutas. Puede crear un spot para un cumpleaños, un concierto, una visita o una fiesta de fin de año; explorar su galería en Global y guardar recorridos como rutas. Con **SpotCam** puede hacer fotos y vídeos sin salir de la app (T32 y ADR-0113). Publicar un spot como mini web en Cloudflare R2 sigue previsto en el MVP, pero está pendiente; la copia de seguridad y la propuesta automática de spots quedan para la fase 2.

## Dónde está cada función

El PRD está repartido (ADR-0119 y ADR-0158): aquí, lo que vale para toda la app; cada función (capacidad), con qué es, sus reglas comunes y su historial, en su especificación de `docs/specs/`; y cada RF, con su historia (Como… quiero… para…), sus criterios y sus escenarios (CUANDO… ENTONCES…), en su fichero de `docs/requisitos/`. **Para cambiar algo, busca aquí la función por su nombre, por su RF o por el fichero de código que vas a tocar, y cambia su RF o su especificación.** Si el cambio toca también lo de toda la app (privacidad, permisos, rendimiento, modelo de datos), cambia además esa sección de aquí.

| Función | Fichero | RF | Código principal |
| --- | --- | --- | --- |
| Global y la galería | [spec-global-y-galeria.md](specs/spec-global-y-galeria.md) | RF-01, RF-02 | `importar.ts`, `galeria.ts`, `ImportacionGaleria.tsx`, `PermisoGaleria.tsx` |
| Spots | [spec-spots.md](specs/spec-spots.md) | RF-03, RF-06, RF-07, RF-08, RF-10 | `asignacion.ts`, `periodos.ts`, `paleta.ts`, `direcciones.ts`, `diario.ts`, `db.ts`, `app/spot/[id].tsx`, `app/spot/editar.tsx`, `app/gestion.tsx`, `LineaTemporal.tsx`, `SelectorGaleria.tsx`, `FiltroFechas.tsx`, `Visor.tsx`, `visor.ts`, `confirmarBorradoSpot.ts`, `confirmarQuitarDelSpot.ts` |
| Rutas | [spec-rutas.md](specs/spec-rutas.md) | RF-16 | `asignacion.ts`, `recorrido.ts`, `iconosDeTipo.ts`, `IconoRuta.tsx`, `app/spot/editar.tsx` |
| El mapa, su panel y Cerca | [spec-mapa.md](https://github.com/palices/daspot/blob/develop/docs/specs/spec-mapa.md) | RF-05, RF-22 | `app/index.tsx`, `app/mapa.tsx`, `PanelMapa.tsx`, `Inicio.tsx`, `PistaMapa.tsx`, `TemaMapa.tsx`, `FranjaCreditos.tsx`, `encuadre.ts`, `chinchetas.ts`, `marcadoresSpot.ts`, `navegacionMapa.ts`, `parametrosMapa.ts`, `iconosDeTipo.ts`, `cerca.ts`, `alrededor.ts`, `externos.ts`, `Cerca.tsx` |
| SpotCam | [spec-spotcam.md](https://github.com/palices/daspot/blob/develop/docs/specs/spec-spotcam.md) | RF-04 | `SpotCam.tsx`, `BocadilloCamara.tsx`, `FueraDeUbicacion.tsx`, `diario.ts`, `galeria.ts`, `plugins/withCamaraSinEscaneres.js`, `patches/expo-camera+58.0.14.patch` |
| En marcha | [spec-en-marcha.md](specs/spec-en-marcha.md) | RF-17 | `marcha.ts`, `EnMarcha.tsx`, `ControlMarcha.tsx`, `avisosMarcha.ts`, `notificaciones.ts` |
| «Sígueme» | [spec-sigueme.md](specs/spec-sigueme.md) | RF-18 | `sigueme.ts`, `seguimiento.ts`, `tareas.ts`, `diario.ts`, `SeguimientoGps.tsx`, `avisosSigueme.ts` |
| Localizadores GPS | [ADR-0155](adr/0155-sin-localizadores-gps-en-la-primera-version.md) | Retirado para la primera versión | — |
| PDF de una ruta o un spot | [spec-pdf.md](https://github.com/palices/daspot/blob/develop/docs/specs/spec-pdf.md) | RF-20 | `pdfRuta.ts`, `rutaEnPdf.ts`, `pdf.ts`, `iconosPdf.ts`, `logoDaspot.ts`, `avisoPdf.ts`, `scripts/iconos/generar-iconos-pdf.mjs` |
| Avisos | [spec-avisos.md](https://github.com/palices/daspot/blob/develop/docs/specs/spec-avisos.md) | RF-09, RF-11 | `notificaciones.ts` |
| Mini web | [spec-mini-web.md](specs/spec-mini-web.md) | RF-12, RF-13, RF-14, RF-15 | — |
| Tutorial y bienvenida | [spec-tutorial.md](https://github.com/palices/daspot/blob/develop/docs/specs/spec-tutorial.md) | RF-21 | `tutorial.ts`, `Tutorial.tsx`, `Bienvenida.tsx`, `PermisoGaleria.tsx`, `Salvavidas.tsx` |
| Ajustes, aspecto e idioma | [spec-ajustes.md](https://github.com/palices/daspot/blob/develop/docs/specs/spec-ajustes.md) | — | `app/acerca.tsx`, `app/licencias.tsx`, `aspecto.ts`, `Aspecto.tsx`, `SelectorAspecto.tsx`, `idioma.ts`, `Idioma.tsx`, `Marca.tsx`, `logoDaspot.ts`, `textos/es.ts` |

## Resumen

Con DaSpot puede ordenar las fotos y vídeos del móvil por **spots**: lugares o eventos con un nombre, un punto en el mapa y un radio. Desde el principio tiene **Global**, que reúne su galería tras conceder el permiso; al elegirlo en el mapa puede ver los medios que tienen ubicación. Para un recorrido puede crear una **ruta**, con tipo y punto de salida, sin radio.

Las fotos y vídeos que hace desde DaSpot se guardan en su álbum. Desde un spot entran directamente en él; desde Global se asignan por el radio del lugar donde los hace. También puede añadir fotos de otro sitio o recibidas de otra persona, conservando su ubicación real. Puede consultar cada spot por años y **visitas** (un día en ese spot) y preparar un PDF de sus spots y rutas. Compartirlos como **mini web** es una función pendiente.

Quiero validar si organizar los recuerdos por lugares, eventos y rutas ayuda a encontrarlos y anima a volver a consultarlos. También quiero comprobar el interés en compartirlos. No limito esa validación a una afición concreta.

**Por qué este MVP mínimo**

- **Valor el primer día:** Global reúne toda la galería nada más dar permiso y la enseña en el mapa con un toque; crear el primer spot cuesta dos toques.
- **Captura sin fricción y sin salir de DaSpot:** Foto abre la **SpotCam**, la cámara de DaSpot, en el sitio del mapa (ADR-0113); DaSpot añade el álbum, la ubicación y el spot. Lo hecho con la cámara del móvil, con todas sus funciones (HDR, modo noche…), también entra en lo que está en marcha, por la hora.
- **Publicar sin coste fijo:** Cloudflare R2 da 10 GB gratis al mes y no cobra la descarga, así que la beta mide la repercusión de las mini webs sin pagar nada.
- **Coste y plazo:** tengo que revisar la estimación inicial, porque ya incorporé la cámara propia, SpotCam. La comparación anterior basada en un MVP sin cámara propia ha quedado desfasada.

**Principio de diseño: muy visual, sencillo y para cualquier nivel de usuario.** Mapa y fotos por encima del texto, iconos grandes, cualquier acción en uno o dos toques y ninguna pantalla que dé por sabido nada técnico (nube, copias, permisos). Desde la ficha de un spot o ruta, Home vuelve directo al mapa, que es el inicio (ADR-0094).

## Problema y alternativas actuales

El usuario ya tiene años de fotos con coordenadas en el móvil, pero ninguna herramienta se las enseña ordenadas por sus lugares y eventos, separadas del resto de su vida.

| Alternativa | Qué hace bien | Qué le falta |
| --- | --- | --- |
| Fotos de Apple / Google Fotos | Mapa de fotos y recuerdos, gratis y ya instalado | No agrupa por lugar ni por evento a gusto del usuario; mezcla aficiones con familia, trabajo y viajes |
| Apps de una actividad concreta | Registro de la actividad y comunidad | Se centran en una afición y no reúnen necesariamente eventos, recuerdos y viajes de distinto tipo |
| Carpetas o álbumes manuales | Control total | No tienen mapa ni historia por lugar; nadie los mantiene más de unas semanas |

La oportunidad es una vista privada por spot, con mapa e historia, que se llena sola con las fotos hechas en el sitio y que se puede publicar con un toque.

## Usuarios objetivo

He pensado DaSpot para quienes quieren reunir y volver a ver las fotos de sus lugares, celebraciones, viajes y actividades. Puede empezar con sus fotos actuales, crear un evento nuevo o añadir fotos sin ubicación.

| Persona | Perfil | Necesidad principal | En el MVP |
| --- | --- | --- | --- |
| Recuerdos personales | Lugares habituales, visitas y momentos cotidianos | Encontrar las fotos por lugar y fecha | Global, spots e historia por visitas |
| Celebraciones y eventos | Cumpleaños, fiestas, quedadas, conciertos y reuniones | Reunir las fotos de un mismo evento aunque cambie de sitio | Spots y asignación manual; mini webs pendientes |
| Grupo o club | Salidas en grupo, concursos | Álbum común por lugar y fecha | Fase 2 |
| Quien recibe un recuerdo | Familiar o amigo | Ver lo que le comparten | PDF; mini web sin instalar la app, pendiente |
| Viajes y recorridos | Paseos, bici, carrera, coche, transporte público, agua o nieve | Recordar el trayecto y sus fotos | Rutas y Sígueme, con validaciones pendientes |

## Hipótesis, métricas y criterio de decisión

Conservo como propuesta inicial una beta de 8 semanas con 30–50 personas y el criterio de cumplir al menos 4 de las 7 primeras métricas antes de ampliar el producto. No son resultados medidos ni un calendario confirmado. Tengo que revisar el reclutamiento para representar los usos actuales de DaSpot y medir publicación cuando estén disponibles las mini webs.

| Métrica | Cómo se mide | Objetivo en beta |
| --- | --- | --- |
| Activación | % que crean al menos un spot y le asignan fotos en su primera semana | ≥ 70% |
| Fotos con ubicación | % de fotos de los spots con ubicación válida | ≥ 80% |
| Uso recurrente | % que abren la app 2+ veces al mes a partir de la semana 4 | ≥ 40% |
| Retención | Activos en semana 8 sobre los que activaron | ≥ 30% |
| Valor percibido | % que responden "me molestaría mucho" si la app desapareciera | ≥ 40% |
| Publicación | % de activos que publican al menos un spot como mini web | ≥ 30% |
| Alcance de la mini web | Visitas medias por mini web publicada | ≥ 10 |
| Demanda de fase 2 | Qué piden más: cámara propia, copia de seguridad, propuesta automática de spots o grupos (encuesta) | Informativa, ordena la fase 2 |

## Alcance

Con el MVP puede consultar la galería, organizar spots y rutas, usar SpotCam y recoger las fotos de la cámara del móvil durante la marcha. También puede exportar sus spots y rutas a PDF. La publicación de mini webs sigue pendiente. Los recuerdos se guardan en el móvil, mientras que el mapa y Cerca necesitan consultar servicios externos.

**Dentro del MVP** (✓ = ya construido en la app)

- ✓ Acceso a la galería: en [spec-global-y-galeria.md](specs/spec-global-y-galeria.md).
- Onboarding sin registro: en [spec-global-y-galeria.md](specs/spec-global-y-galeria.md).
- ✓ **Global, un spot más**: en [spec-global-y-galeria.md](specs/spec-global-y-galeria.md).
- ✓ **Mis spots**: en [spec-spots.md](specs/spec-spots.md).
- ✓ **Crear un spot**: en [spec-spots.md](specs/spec-spots.md).
- ✓ **Crear una ruta**: en [spec-rutas.md](specs/spec-rutas.md).
- **«Sígueme»**: en [spec-sigueme.md](specs/spec-sigueme.md).
- **Seguimiento del GPS**: en [spec-sigueme.md](specs/spec-sigueme.md).
 - **Localizadores GPS**: retirados de la primera versión por [ADR-0155](adr/0155-sin-localizadores-gps-en-la-primera-version.md). La especificación que queda es histórica.
 - **Nota de alcance:** las filas de datos y arquitectura de Traccar que aparecen más abajo describen la implementación histórica y no forman parte de la primera versión.
- **Fotos y vídeos desde DaSpot, con la SpotCam**: en [spec-spotcam.md](https://github.com/palices/daspot/blob/develop/docs/specs/spec-spotcam.md).
- ✓ **Añadir fotos a un spot a mano**: en [spec-spots.md](specs/spec-spots.md).
- ✓ **Historia de un spot**: en [spec-spots.md](specs/spec-spots.md).
- ✓ **Mapa**: en [spec-mapa.md](https://github.com/palices/daspot/blob/develop/docs/specs/spec-mapa.md).
- **Reorganización en torno al mapa**: en [spec-mapa.md](https://github.com/palices/daspot/blob/develop/docs/specs/spec-mapa.md).
- Notificación "hace un año en este spot": en [spec-avisos.md](https://github.com/palices/daspot/blob/develop/docs/specs/spec-avisos.md).
- **Publicar un spot como mini web**: en [spec-mini-web.md](specs/spec-mini-web.md).
- **Gestionar publicaciones**: en [spec-mini-web.md](specs/spec-mini-web.md).

**Decidido para fase 2 (solo si la beta valida)**

| Función | Decisión tomada |
| --- | --- |
| Cámara rápida propia | Adelantada como SpotCam (T32, ADR-0113), que convive con la cámara nativa. Quedan para después disparar con los botones de volumen y capturar desde la pantalla de bloqueo |
| Propuesta automática de spots | Detectar en la galería zonas con fotos de muchos días distintos y proponerlas como spot (aceptar, descartar o corregir), excluyendo casa y trabajo; y que las fotos nuevas de la cámara nativa entren solas en los spots que las contienen |
| Audio y notas | Grabadora y notas dentro de la app, ligadas al spot |
| Copia de seguridad | Datos de los spots siempre en la nube, sin preguntar; copia de fotos opcional con una sola pregunta en lenguaje llano, alojada en R2 |
| Recuperar en otro móvil | Email y código de un solo uso; vuelven los spots y las fotos que estén en la galería o en la copia |
| Plan de pago | Publicar es gratis con límites (tamaño y 90 días por spot); spot ampliado o permanente con pago único por compra in‑app, de la que Apple y Google se quedan un 15–30%; precio a validar, nunca por GB |
| Grupos y web multi‑zona | Después de la fase 2; las rutas de distintas actividades ya forman parte del producto |

## Requisitos funcionales

Veintidós historias; las once *Must* son el mínimo para lanzar la beta. Cada RF es una historia de usuario y vive en su fichero de `docs/requisitos/` (ADR-0158), con su historia, sus criterios de aceptación, sus escenarios y sus tickets; la columna Estado, sacada de ese fichero, indica lo que ya hace la app. Esta entrega incluye catorce de esos ficheros; los demás enlazan al repositorio de DaSpot.

| ID | Historia de usuario | Prioridad | Estado | Capacidad |
| --- | --- | --- | --- | --- |
| [RF-01](requisitos/rf-01-empezar-sin-registro.md) | Quiero empezar sin registrarme | Must | Parcial: permiso de fotos | [Global y galería](specs/spec-global-y-galeria.md) |
| [RF-02](requisitos/rf-02-global-en-el-mapa.md) | Quiero ver todas mis fotos en el mapa el primer día | Must | Hecho (rendimiento sin medir en release) | [Global y galería](specs/spec-global-y-galeria.md) |
| [RF-03](requisitos/rf-03-crear-spots.md) | Quiero crear mis spots, sean lugares o eventos | Must | Hecho | [Spots](specs/spec-spots.md) |
| [RF-04](https://github.com/palices/daspot/blob/develop/docs/requisitos/rf-04-fotos-desde-la-spotcam.md) | Quiero que las fotos que hago en un spot entren solas, sin salir de DaSpot | Must | Hecho en código, sin probar en el móvil | [SpotCam](https://github.com/palices/daspot/blob/develop/docs/specs/spec-spotcam.md) |
| [RF-05](https://github.com/palices/daspot/blob/develop/docs/requisitos/rf-05-ver-los-spots-en-el-mapa.md) | Quiero ver mis spots en un mapa | Must | Hecho salvo el mapa offline | [Mapa y Cerca](https://github.com/palices/daspot/blob/develop/docs/specs/spec-mapa.md) |
| [RF-06](requisitos/rf-06-historia-de-un-spot.md) | Quiero ver la historia de un spot por años | Must | Hecho | [Spots](specs/spec-spots.md) |
| [RF-07](requisitos/rf-07-anadir-o-quitar-fotos-a-mano.md) | Quiero añadir o quitar fotos de un spot a mano | Must | Hecho | [Spots](specs/spec-spots.md) |
| [RF-08](requisitos/rf-08-crear-un-spot-desde-el-mapa.md) | Quiero crear un spot desde el mapa | Must | Hecho | [Spots](specs/spec-spots.md) |
| [RF-09](https://github.com/palices/daspot/blob/develop/docs/requisitos/rf-09-hace-un-ano.md) | Quiero recordar qué hice hace un año | Should | Pendiente | [Avisos](https://github.com/palices/daspot/blob/develop/docs/specs/spec-avisos.md) |
| [RF-10](requisitos/rf-10-filtrar-por-ano-y-tipo.md) | Quiero filtrar por año y tipo de medio | Should | Parcial: año y mes en las fotos de un spot (también Global) y al añadir fotos | [Spots](specs/spec-spots.md) |
| [RF-11](https://github.com/palices/daspot/blob/develop/docs/requisitos/rf-11-camara-sin-ubicacion.md) | Quiero saber si mi cámara no guarda la ubicación | Should | Pendiente | [Avisos](https://github.com/palices/daspot/blob/develop/docs/specs/spec-avisos.md) |
| [RF-12](requisitos/rf-12-publicar-una-mini-web.md) | Quiero publicar un spot como mini web | Must | Pendiente | [Mini web](specs/spec-mini-web.md) |
| [RF-13](requisitos/rf-13-gestionar-lo-publicado.md) | Quiero gestionar lo que he publicado | Must | Pendiente | [Mini web](specs/spec-mini-web.md) |
| [RF-14](requisitos/rf-14-ver-la-mini-web-sin-instalar.md) | Quien recibe el enlace quiere verlo sin instalar nada | Must | Pendiente | [Mini web](specs/spec-mini-web.md) |
| [RF-15](requisitos/rf-15-subida-que-no-se-pierde.md) | Quiero que la subida no se pierda | Should | Pendiente | [Mini web](specs/spec-mini-web.md) |
| [RF-16](requisitos/rf-16-guardar-una-ruta.md) | Quiero guardar un recorrido como una ruta | Should | Hecho | [Rutas](specs/spec-rutas.md) |
| [RF-17](requisitos/rf-17-fotos-de-la-camara-en-marcha.md) | Quiero hacer fotos con la cámara normal del móvil durante una salida y que vayan solas a su ruta o spot | Should | Hecho (Android) | [En marcha](specs/spec-en-marcha.md) |
| [RF-18](requisitos/rf-18-sigueme.md) | Quiero que DaSpot me siga en una salida o un paseo, aunque no haga fotos | Should | Hecho en código, sin probar en el móvil | [Sígueme](specs/spec-sigueme.md) |
| [RF-19](https://github.com/palices/daspot/blob/develop/docs/requisitos/rf-19-localizadores-gps.md) | Quiero seguir en el mapa un localizador GPS (de mi hijo, mi perro, mi coche) | Could | Retirado para la primera versión por ADR-0155 | [Localizadores GPS](https://github.com/palices/daspot/blob/develop/docs/specs/spec-localizadores.md) |
| [RF-20](https://github.com/palices/daspot/blob/develop/docs/requisitos/rf-20-pdf-de-ruta-o-spot.md) | Quiero un PDF de una ruta o un spot para guardarlo o compartirlo | Could | Hecho (probado en el S25, en rutas y spots, con las miniaturas cuadradas), salvo los tres últimos criterios | [PDF](https://github.com/palices/daspot/blob/develop/docs/specs/spec-pdf.md) |
| [RF-21](https://github.com/palices/daspot/blob/develop/docs/requisitos/rf-21-tutorial.md) | Quiero aprender a usar DaSpot la primera vez, tocando sus botones de verdad | Should | Hecho en código, sin probar en el móvil | [Tutorial y bienvenida](https://github.com/palices/daspot/blob/develop/docs/specs/spec-tutorial.md) |
| [RF-22](https://github.com/palices/daspot/blob/develop/docs/requisitos/rf-22-despejar-la-pantalla.md) | Quiero despejar la pantalla para moverme por el mapa con libertad | Could | Hecho en código, sin probar en el móvil | [Mapa y Cerca](https://github.com/palices/daspot/blob/develop/docs/specs/spec-mapa.md) |

## Flujos clave

Todo arranca en el mapa con su panel (ADR-0070): Global ya reúne la galería y el usuario crea sus spots cuando quiere. A partir de ahí, lo que hace desde un spot entra directamente en él.

```mermaid
flowchart LR
    subgraph Primera vez
        A["Permiso de fotos<br/>sin registro"] --> B["Global: importar galería<br/>GPS y fecha, sin copiar"]
        B --> C["Crear spot<br/>posición actual o pulsar el mapa"]
        C --> D["Añadir fotos<br/>de la galería, si se quiere"]
    end
    subgraph Cada salida o evento
        E["Foto o vídeo<br/>desde DaSpot"] --> F{¿Desde un spot<br/>o desde Global?}
    end
    F -- "desde un spot" --> G["Entra en ese spot<br/>y en Global"]
    F -- "desde Global" --> H{"¿Dentro del radio<br/>de un spot?"}
    H -- sí --> G
    H -- "no o sin GPS" --> I["Solo en Global"]
```

En cada salida o evento el usuario abre el spot y hace la foto con la SpotCam, sin salir de DaSpot. La foto se guarda en la galería, en el álbum DaSpot, y entra directamente en ese spot, con su ubicación real, aunque el evento se haya movido fuera del radio.

**Publicar un spot:** paso a paso, en [spec-mini-web.md](specs/spec-mini-web.md).

## Modelo de datos

Todo vive en SQLite en el móvil y los medios se referencian por su ID en la galería, sin copiarlos. Solo lo que el usuario publica sale del móvil: su registro en Cloudflare D1 y sus archivos en R2.

| Entidad | Campos clave | Dónde vive |
| --- | --- | --- |
| Usuario | id (anónimo, generado en el móvil), email, email_verificado_en, avisos_activos | Móvil; en el servidor solo id, email y verificación |
| Spot | id, tipo (spot / ruta), nombre, centro o salida (lat/lon), radio_m (0 en las rutas), creado_en, trazado (línea de las rutas guardadas de Cerca o grabadas con «Sígueme») y trazado_sin_senal (sus tramos sin señal GPS, ADR-0107) | Móvil |
| Recorrido | id, spot_id (ruta o spot), inicio, fin, trazado (línea simplificada; en un spot, el paseo) | Móvil; se borra con su ruta o spot |
| Punto del recorrido | recorrido_id, hora, punto, precisión_m (lo grabado con «Sígueme») | Móvil; se borra con su recorrido |
| Medio de spot | id_galería, spot_id (vacío: solo Global), tipo (foto/vídeo), origen (app / galería), punto, precisión_m, capturado_en, duración, asignado_a_mano, situado_por_recorrido | Móvil; referencia a la galería, no copia |
| Entrada de Global | id_galería, tipo, punto, capturado_en, duración | Móvil; índice de toda la galería |
| Ajustes | clave, valor (p. ej. hasta dónde se importó la galería) | Móvil |
| Conexión a Traccar | servidor, correo, token (caduca al año; nunca la contraseña) | Móvil, en el almacén seguro del sistema (expo-secure-store), fuera de la copia de seguridad |
| Localizador y sus posiciones | id, nombre, número del aparato; hora del GPS, punto, precisión | Servidor Traccar del usuario; DaSpot las lee y no las guarda |
| Localizadores quitados del mapa | ids de los que el usuario desmarcó en el menú de la antena | Móvil (SQLite, ajustes) |
| Publicación | id, spot_id, slug (no adivinable), título, fecha, precisión_ubicación (oculta / difuminada / exacta), estado (subiendo / publicada / retirada), visitas, tamaño_total, creada_en | Servidor (D1); es la mini web |
| Medio publicado | id, publicación_id, clave_r2, tipo, ancho, alto, duración, tamaño | R2; archivo comprimido y sin GPS |

Una **visita** no se guarda: son los medios de un spot hechos el mismo día local. Los medios con `asignado_a_mano` conservan su spot aunque se muevan o se borren otros spots; el resto se recoloca por GPS.

## Requisitos no funcionales

Privacidad y rapidez mandan: los spots no salen del móvil salvo los que el usuario publica, el gasto nunca supera lo previsto y la app debe sentirse instantánea incluso con galerías grandes.

- **Privacidad:** spots, fotos y coordenadas no salen del móvil salvo lo que el usuario publica; al servidor llegan el ID anónimo, el email y métricas de uso sin ubicación. Excepción a petición del usuario: "Cerca" (T19, ADR-0054 y ADR-0056) envía a OpenStreetMap y Wikimedia zonas aproximadas (teselas fijas de unos 28 km, nunca el punto exacto) para buscar rutas y lugares cercanos. Antes, un aviso la primera vez; una vez aceptado, lo de alrededor de cada spot se precarga en segundo plano mientras la app está abierta. Lo grabado con «Sígueme» (RF-18), con la hora de cada punto, es un dato sensible: no sale del móvil, salvo dibujado en el PDF que el usuario crea y comparte (RF-20), y se borra con su ruta o spot. Los localizadores GPS quedan fuera de la primera versión por ADR-0155; no se conectan ni se consultan en el alcance actual. Seguir a una persona exige su consentimiento (RGPD). El PDF de una ruta o un spot (RF-20, ADR-0114 y ADR-0117) lleva sus fotos, dónde se hizo cada una y lo grabado con «Sígueme» (en un spot, también su sitio y su radio): se crea en el móvil solo cuando el usuario lo pide, con un aviso la primera vez, y DaSpot no lo envía; para la imagen del mapa se piden a OpenFreeMap las teselas de la zona de la ruta, como al verla en el mapa.
- **Publicación:** mini webs con enlace no adivinable y no indexadas en buscadores; ubicación oculta por defecto; GPS eliminado de los metadatos; el usuario las retira cuando quiera.
- **Coste controlado:** Cloudflare no tiene tope de gasto, así que lo pone DaSpot. Máximo 300 MB y 150 archivos por mini web, con vídeos de hasta 60 s a 720p (propuesta). El servidor comprueba los límites antes de autorizar cada subida y rechaza nuevas publicaciones si el almacenamiento total pasa de 9 GB, por debajo de los 10 GB gratis, hasta decidir pasar a pago. Aviso de presupuesto en Cloudflare a partir de 1 $.
- **Permisos:** acceso completo a fotos (en Android, también el permiso de ubicación de los medios); cámara y micrófono para hacer fotos y vídeos desde DaSpot; ubicación con el permiso «mientras se usa la app» (nunca «Permitir siempre»), para situar lo que se captura, crear un spot donde se está, centrar el mapa y grabar el recorrido de «Sígueme». Esa grabación se arranca con DaSpot en pantalla y sigue con la pantalla apagada o con la Cámara abierta gracias a una notificación fija: en Android, un servicio en primer plano de tipo ubicación, que se declara en Google Play; en iOS, el modo de fondo de ubicación, con su indicador azul. Notificaciones opcionales. El acelerómetro, sin permiso, solo con el visor abierto, para girar lo de dentro con el móvil de lado (ADR-0151); el de actividad física que declara su librería (`ACTIVITY_RECOGNITION`) se quita. En Android, Expo Go no tiene acceso a la galería: se prueba con un development build.
- **Rendimiento:** importación de 10.000 fotos en ≤ 2 min, por lotes, reanudable y sin bloquear la interfaz; mapa fluido con 1.000 spots; galerías de 50.000+ fotos soportadas de forma incremental. Se mide con versiones release en un móvil de gama media.
- **Sin conexión:** mapa base de los spots descargado en el móvil; mapa, fichas y fotos consultables sin red.
- **Manejo visual y sencillo:** mapa y fotos por encima del texto; iconos grandes; cualquier acción en uno o dos toques; alto contraste legible a pleno sol; textos sin jerga para cualquier nivel de usuario.
- **Espacio:** la app no duplica fotos; lo que se hace desde DaSpot se guarda una sola vez, en el álbum DaSpot de la galería; la app solo guarda la base de datos, miniaturas en caché, el mapa base y las fotos de fuera (versión reducida) de las rutas y lugares que el usuario guarda desde "Cerca" (ADR-0054).
- **Batería:** el GPS solo se usa al capturar, al crear un spot, al centrar el mapa y, mientras dura «Sígueme», para grabar el recorrido (una posición cada 10, 5 o 2 s, según el seguimiento del GPS que elige el usuario; ADR-0083 y ADR-0084). «Sígueme» empieza al tocar las huellas, Foto o Empezar y también al elegir un spot o ruta (o crearlo), siempre tras su ventana salvo que el usuario la haya omitido (ADR-0141 y ADR-0142). Fuera de «Sígueme», nada sigue la ubicación en segundo plano. El gasto de «Sígueme» se mide en los móviles de prueba, nivel por nivel: hasta entonces, las notas de batería de cada nivel son orientativas.
- **Cumplimiento:** RGPD (consentimiento del email y de las métricas, borrado de datos, fotos de terceros en mini webs); botón de denuncia y retirada de contenido; justificación del acceso completo a fotos ante App Store y Google Play.
- **Modo claro u oscuro (ADR-0093):** en Ajustes, a la derecha de la tarjeta de DaSpot, sol (claro), luna (oscuro) y «A» (automático, el del móvil; de fábrica). Todas las pantallas cambian al momento, con los colores del boceto en oscuro (azul marino casi negro y cian). El mapa sigue su propio tema y los colores de los spots no cambian.
- **Plataformas:** iOS 16+ y Android 10+.

## Arquitectura

Arquitectura hexagonal (puertos y adaptadores): el dominio — spots, radio, asignación por GPS y visitas — no conoce React Native ni SQLite y no llama a ningún servicio externo. Se comunica a través de puertos, y cada tecnología es un adaptador intercambiable.

**Hasta publicar** (decidido por el usuario el 2026-12-03, [ADR-0152](adr/0152-capas-reales-y-puertos-implicitos-hasta-publicar.md)): solo la ubicación y la cámara tienen puerto (`UbicacionPort` y `CamaraPort`). Los demás puertos son implícitos (las funciones de cada adaptador, sin interfaz), y los casos de uso importan sus adaptadores directamente: es deuda aceptada hasta que se prepare la publicación de DaSpot en Google Play o entre la publicación de mini webs, lo que llegue antes. Entonces, un ADR nuevo decide si se formalizan.

```mermaid
flowchart LR
    subgraph Entrada["Adaptadores de entrada"]
        UI["UI React Native · Expo Router<br/>Mis spots, spot, mapa"]
        BG["Importación de la galería<br/>en segundo plano"]
        REC["Recorrido de Sígueme<br/>expo-task-manager"]
    end
    subgraph App["Aplicación · casos de uso y puertos"]
        DOM["Dominio<br/>spots, radio, asignación por GPS<br/>visitas, límites de publicación"]
    end
    subgraph Salida["Adaptadores de salida"]
        GAL["expo-media-library<br/>GaleriaPort"]
        DB["SQLite<br/>RepositorioPort"]
        CAM["SpotCam · expo-camera<br/>CamaraPort"]
        UBI["expo-location<br/>UbicacionPort"]
        AV["Avisos locales<br/>AvisosPort"]
        TES["Teselas · OpenFreeMap / MapTiler<br/>MapaBasePort"]
        D1["Cloudflare D1<br/>IdentidadPort"]
        PH["PostHog<br/>MetricasPort"]
        R2["Cloudflare R2<br/>PublicacionPort"]
        TRC["Servidor Traccar del usuario<br/>LocalizadoresPort"]
    end
    UI --> App
    BG --> App
    REC --> App
    App --> GAL & DB & CAM & UBI & AV & TES & D1 & PH & R2 & TRC
```

- **Dominio:** entidades y reglas puras en TypeScript (a qué spot pertenece un punto según los radios, una visita por spot y día, rutas, «Sígueme», límites de publicación); sin dependencias de framework ni del móvil. Puede conocer el formato de un servicio externo (construir sus consultas y leer sus respuestas, como Overpass, Commons, Mapillary o Traccar), pero la llamada la hace siempre un adaptador (ADR-0054, ADR-0085 y ADR-0152).
- **Presentación pura:** lo que decide el aspecto sin Expo ni React Native (colores, iconos, idiomas, los pasos del tutorial, el giro y el zoom del visor, el HTML del PDF), aparte del dominio y probado igual, sin móvil (ADR-0152).
- **Aplicación:** casos de uso (importar la galería, crear, editar y borrar spots, hacer foto o vídeo, añadir y quitar fotos de un spot, recolocar por GPS, empezar y terminar «Sígueme», situar por el recorrido, publicar spot, retirar publicación) que orquestan el dominio y definen los puertos.
- **Adaptadores de entrada:** pantallas en React Native (Expo, con Expo Router) y el mapa de MapLibre; la importación de la galería en segundo plano; la recepción de las posiciones de «Sígueme» (la tarea de expo-task-manager que las recibe de expo-location y se las da al caso de uso).
- **Adaptadores de salida:** expo-media-library (galería y álbum DaSpot), SQLite (repositorio), la cámara de la SpotCam con expo-camera (`CamaraPort`, ADR-0113 y ADR-0153; la SpotCam solo pinta), expo-location (`UbicacionPort`, y la grabación de «Sígueme»), notificaciones locales, teselas (OpenFreeMap en desarrollo y beta; MapTiler en producción, con vista satélite y mapas offline), Cloudflare (identidad y publicaciones), PostHog (métricas) y el servidor Traccar del usuario (localizadores GPS, solo lectura; ADR-0085).
- **Raíces de composición:** lo que arranca la app (`index.ts`, las tareas sin pantalla y los proveedores de las pantallas) crea los adaptadores y se los da a los casos de uso.
- **Publicación:** un Worker de Cloudflare valida al usuario y los límites, y firma una URL de subida por archivo. La app sube directo a R2 con `File.upload` de expo-file-system (PUT con progreso); las claves de R2 viven solo en el Worker. La mini web la sirve el Worker en el dominio de DaSpot y los medios salen de R2 con caché de Cloudflare, sin coste de descarga.
- **Un solo proveedor de backend:** Cloudflare (Workers, D1 y R2) sustituye a Supabase; el código de confirmación se envía con un servicio de email transaccional (p. ej. Resend).
- **Por qué hexagonal:** la fase 2 entra como adaptadores nuevos (copia de seguridad en R2, o cambiar la librería de la SpotCam) sin tocar el dominio; cambiar de proveedor es cambiar un adaptador; el dominio se prueba con adaptadores falsos, sin móvil.
- **Regla de dependencias:** el dominio no importa nada de fuera; la presentación pura, solo el dominio; la aplicación importa el dominio, la presentación pura, los textos y los puertos (y, hasta publicar, los adaptadores con puerto implícito, ADR-0152); los adaptadores importan los puertos, nunca al revés; las pantallas no importan adaptadores de salida. Qué fichero va en cada capa y qué puede importar: ADR-0152 y `CLAUDE.md` («Capas»).
- **Coste:** más capas y algo más de código inicial; el dominio debe mantenerse pequeño para no sobrediseñar un MVP de 8 semanas.

## Riesgos y preguntas abiertas

El riesgo principal es que organizar por spots no aporte lo suficiente frente a Fotos; el MVP existe precisamente para comprobarlo barato.

| Riesgo | Impacto | Mitigación |
| --- | --- | --- |
| Valor insuficiente frente a la galería del móvil | Alto | Es lo que mide la beta; criterio de parada definido de antemano |
| Contenido ilegal o inapropiado en mini webs | Alto | Email confirmado para publicar, botón de denuncia, retirada en 24 h, condiciones de uso |
| Fotos sin GPS (ubicación de la cámara desactivada, fotos recibidas por WhatsApp) | Alto | Lo hecho desde DaSpot guarda la ubicación del móvil aunque la cámara no la escriba; con «Sígueme», las fotos sin ubicación y los vídeos se sitúan por la hora en el recorrido; asignación manual a un spot; aviso para activar la ubicación en la cámara (RF-11) |
| El fabricante corta la grabación de «Sígueme» para ahorrar batería (Samsung, y sobre todo OPPO con ColorOS) | Medio | Notificación fija mientras dura; probarlo en los dos móviles de prueba; si hace falta, explicar cómo quitar DaSpot del ahorro de batería. Un hueco en el recorrido deja sin situar las fotos sin ubicación de ese rato |
| Fotos de los spots mezcladas con el resto de la galería | Medio | Los spots solo contienen lo hecho dentro de su radio desde DaSpot y lo añadido a mano; Global queda aparte |
| Gasto sin tope en Cloudflare | Medio | Límites por mini web y global comprobados en el Worker; aviso de presupuesto |
| Fotos de terceros en mini webs (fiestas, eventos) | Medio | Enlace no indexado, aviso al publicar, retirada a petición |
| Rendimiento en móviles de gama media | Medio | Medir con versiones release (no con el development build); optimizar listas y miniaturas si hace falta |
| Subidas largas en Android (sin segundo plano) | Medio | Progreso visible, aviso de mantener la app abierta, reanudar archivo a archivo |
| Fotos solo en iCloud o Google Fotos (optimizadas) | Medio | Usar miniatura y metadatos locales; descargar el original solo al abrirlo o publicarlo |
| Usuario borra fotos de la galería | Medio | El spot muestra el hueco y avisa; nada se rompe |
| Acceso limitado a fotos en iOS | Medio | Explicar en el onboarding por qué hace falta acceso completo |
| Galerías muy grandes | Medio | Importación incremental por lotes, reanudable |
| Seguir con un localizador a alguien sin su consentimiento | Alto | DaSpot solo lee el servidor Traccar del usuario; aviso y condiciones de uso (T21); declarar la función en Google Play y explicarla (política contra apps espía) antes de publicarla |
| Fecha u hora del móvil mal puestas | Bajo | Las fotos quedan con fecha errónea y los mapas no cargan (certificados); detectar y avisar de activar la hora automática |

**Preguntas abiertas**

- [ ] ¿Proponer spots automáticamente a partir de la galería (fase 2) o basta con crearlos a mano?
- [ ] ¿Android e iOS a la vez o empezar por uno? En España Android tiene más cuota.
- [ ] ¿Cómo reclutar 30–50 personas que representen recuerdos cotidianos, celebraciones, viajes y recorridos?
- [ ] ¿Qué combinación de spots y rutas probar primero para comprobar que DaSpot resulta útil en esos contextos?
- [ ] ¿Dominio para las mini webs (p. ej. daspot.app)? Debe gestionarse en Cloudflare.
- [ ] ¿Precio y duración del spot de pago? El coste real de R2 por spot es de céntimos al año, así que el precio lo marca el valor percibido, no el coste.

## Roadmap

Con 1–2 desarrolladores, prototipo y MVP salen en 8 semanas y la decisión sobre la fase 2 llega en la semana 16; la estimación es orientativa.

| Fase | Semanas | Entregables | Control al cerrar |
| --- | --- | --- | --- |
| Prototipo | 1–2 | App Android con Global, spots creados por el usuario, captura desde DaSpot y mapa (construido); probarlo con 5 usuarios en salidas y eventos reales | Control 1: 4 de 5 crean spots y vuelven a usarlos |
| MVP | 3–8 | Onboarding con email, publicar y gestionar mini webs, mapa offline, aviso de cámara sin ubicación, iOS | — |
| Beta | 9–16 | 30–50 usuarios, 8 semanas de uso, métricas y encuesta | Control 2: 4 de 7 métricas cumplidas |
| Fase 2 | Solo si se valida | Volumen y pantalla de bloqueo en la SpotCam, propuesta automática de spots, copia de seguridad, spot de pago | — |

Si el control 1 falla, se revisa cómo se crean y llenan los spots antes de seguir; si falla el control 2, se pivota o se para sin haber invertido en copia de seguridad. La SpotCam se adelantó por decisión del usuario (2026-11-25).

## Historial de decisiones

Cada decisión está en el fichero de su función, en su sección «Historial» (tabla «Dónde está cada función», arriba).


