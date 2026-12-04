# DaSpot — prompts técnicos depurados

Estos prompts resumen las decisiones más importantes del desarrollo de DaSpot. Los he depurado para que puedan reutilizarse en un proyecto real: cada uno explica el contexto, el objetivo, las restricciones, la salida que espero y cómo comprobaría el resultado.

Parten del historial de desarrollo de `daspot-app` y de los ADR asociados. Mantengo la referencia a la sección original para poder seguir el razonamiento, pero el texto está escrito con el nivel de precisión que usaría al trabajar con un equipo de ingeniería.

## Cómo usar estos prompts

Antes de ejecutar uno, hay que pasarle al agente el PRD vigente, los ADR relacionados, el estado del repositorio y las pruebas actuales. El agente debe inspeccionar primero el código y la documentación, proponer un plan y señalar cualquier contradicción antes de editar. Las decisiones de producto y experiencia de usuario siguen necesitando una respuesta explícita antes de implementarse.

Cada prompt incluye:

- **Contexto:** qué problema hay y qué decisiones ya están tomadas.
- **Objetivo:** qué resultado se busca.
- **Restricciones:** límites técnicos, de producto, privacidad o proceso.
- **Entregables:** qué debe quedar documentado o implementado.
- **Validación:** cómo saber que el trabajo está terminado.

## 1. Producto y alcance

### Prompt 1. Renombrar y ampliar el producto

**Origen:** `docs/prompts.md`, §7; ADR-0017 y ADR-0024.

```text
Contexto:
La aplicación nació con el nombre DaFishing, pero el concepto ya no se limita a la pesca. Un spot puede representar un lugar, una visita, un cumpleaños, una fiesta, un concierto, una actividad deportiva, una reunión o cualquier otro evento. También existen rutas y una vista Global que reúne la galería del móvil.

Objetivo:
Renombrar el producto a DaSpot y hacer que la marca, el lenguaje de la interfaz y los identificadores técnicos representen lugares y eventos de cualquier tipo.

Restricciones:
- No dejes referencias visibles a pesca en nombres, textos, iconos, álbumes, esquemas, enlaces ni identificadores.
- Conserva la distinción entre Global, spots y rutas.
- No cambies el comportamiento funcional sin documentar primero el cambio en el PRD.
- El icono debe comunicar momentos geolocalizados, no una actividad concreta.

Entregables:
1. Actualiza nombre visible, paquete, esquema de enlaces, base de datos, álbum de galería y textos.
2. Diseña un icono reutilizable en app, mapa, notificaciones y marcadores.
3. Crea o actualiza el ADR con las consecuencias de migrar el nombre.
4. Revisa el PRD y las categorías de spots para eliminar la interpretación de producto vertical.

Validación:
- Buscar referencias antiguas en código, textos, assets y documentación.
- Ejecutar TypeScript, lint y tests.
- Comprobar que cada categoría de spot y cada tipo de ruta tiene nombre e icono.
```

### Prompt 2. Convertir el PRD en fuente de verdad

**Origen:** `docs/prompts-aux.md`, W1; ADR-0119.

```text
Contexto:
El proyecto es brownfield: el código, el PRD y los ADR han evolucionado a ritmos distintos. El PRD debe ser la fuente de verdad y está repartido entre un documento transversal y un documento por función.

Objetivo:
Revisar el PRD completo, resolver contradicciones de forma explícita y dejar cada requisito funcional en el documento que le corresponde.

Restricciones:
- No borres requisitos sin registrar la decisión.
- Conserva los identificadores RF; no reutilices un número retirado.
- Cada RF debe tener prioridad, estado, criterios de aceptación y escenarios «CUANDO… ENTONCES…».
- La tabla «Dónde está cada función» y la tabla de requisitos deben apuntar al mismo archivo.
- Si una decisión contradice el comportamiento actual, separa «lo construido» de «lo decidido para después».

Entregables:
1. Índice transversal con privacidad, permisos, rendimiento, datos y arquitectura.
2. Un documento por función, con historial de decisiones.
3. Tabla de trazabilidad entre función, RF, fichero de código, tests y ADR.
4. Test que detecte RF duplicados, enlaces rotos o documentos fuera del índice.

Validación:
- Ejecutar el test del PRD.
- Revisar que todos los escenarios tienen una comprobación o están marcados como pendientes.
- Revisar la tabla después de cada cambio funcional.
```

### Prompt 3. Especificar Global, spots y rutas

**Origen:** `docs/prompts.md`, §6; ADR-0014, ADR-0015, ADR-0016 y ADR-0041.

```text
Contexto:
DaSpot organiza la galería sin duplicar los originales. Global es el índice de toda la galería. Un spot tiene nombre, centro y radio; una ruta tiene nombre, tipo y salida, pero no radio. Un spot también puede representar un evento que cambia de ubicación.

Objetivo:
Definir un modelo de producto que permita consultar recuerdos por lugar, evento o recorrido sin mezclar las reglas de asignación.

Restricciones:
- Global no es una colección normal que el usuario tenga que crear.
- Una foto añadida manualmente conserva su ubicación real y no vuelve a moverse por GPS.
- Una foto tomada desde un spot entra en ese spot aunque esté fuera de su radio.
- Una ruta solo recibe medios capturados desde ella, durante la marcha o añadidos manualmente.
- Borrar un spot no debe borrar el original de la galería.

Entregables:
1. Requisitos funcionales para Global, spots y rutas.
2. Reglas de asignación automática, asignación manual y visitas.
3. Casos de borde: fotos sin GPS, eventos con varias ubicaciones y medios recibidos de terceros.
4. ADR y tests de dominio que hagan ejecutables esas reglas.

Validación:
- Probar una foto dentro de dos radios, fuera de todos, añadida manualmente y capturada desde un evento desplazado.
- Probar que una ruta no recibe fotos por radio.
- Probar que borrar un spot mantiene los originales y Global.
```

## 2. Arquitectura y plataforma

### Prompt 1. Elegir el stack móvil

**Origen:** `docs/prompts.md`, §§1 y 4; ADR-0001, ADR-0002, ADR-0008 y ADR-0022.

```text
Contexto:
Necesito una aplicación móvil para Android e iOS con mapa, galería, cámara, GPS, almacenamiento local y posibilidad de probar en un móvil real desde Windows. El MVP necesita avanzar rápido y compartir la mayor parte del código entre plataformas.

Objetivo:
Comparar Expo/React Native con una implementación nativa en Kotlin y decidir el stack del MVP.

Evalúa:
- cobertura de cámara, ubicación, galería y mapas;
- experiencia de desarrollo y pruebas en Windows;
- rendimiento en móviles de gama media;
- coste de mantener Android e iOS;
- acceso a módulos nativos y posibilidad de crear development builds;
- riesgos de migración futura.

Restricciones:
- No confundas Expo Go con un development build: la galería y otros módulos nativos requieren la segunda opción.
- Comprueba la versión de Expo usada en package.json y consulta su documentación versionada.
- Justifica la decisión por el alcance y el plazo del MVP, no por preferencias personales.

Entregables:
1. Tabla comparativa.
2. Recomendación argumentada.
3. ADR con decisión, alternativas descartadas y consecuencias.
4. Primer flujo de prueba: cámara, coordenadas y ejecución en dispositivo real.

Validación:
- Instalar la app en un dispositivo Android.
- Comprobar que la prueba de cámara y GPS funciona en un development build.
```

### Prompt 2. Diseñar las capas y los límites de dependencia

**Origen:** `docs/prompts.md`, §18.1; ADR-0011, ADR-0152 y ADR-0153.

```text
Contexto:
El producto necesita reglas puras para spots, rutas, asignaciones, visitas, recorridos y presentación. También necesita adaptadores para SQLite, galería, cámara, ubicación, notificaciones, mapas y servicios externos. La revisión de arquitectura ha detectado imports directos desde casos de uso hacia adaptadores.

Objetivo:
Definir una arquitectura por capas que permita probar el dominio sin React Native y reducir el acoplamiento sin introducir abstracciones innecesarias para el MVP.

Capas mínimas:
- dominio: reglas de negocio sin Expo;
- presentación pura: colores, iconos, idioma, tutorial, visor y composición del PDF;
- casos de uso: orquestación de operaciones;
- puertos: contratos para cámara y ubicación, y los que se formalicen después;
- adaptadores de salida: SQLite, galería, cámara, ubicación, notificaciones, red y PDF;
- adaptadores de entrada: pantallas, componentes y navegación;
- raíces de composición: creación y conexión de adaptadores.

Restricciones:
- El dominio no importa React Native, Expo ni servicios externos.
- Las pantallas no importan directamente SQLite, galería ni ubicación.
- No hagas un refactor masivo sin medir el riesgo y el beneficio visible.
- Registra la deuda aceptada y su condición de salida.

Entregables:
1. Mapa de capas y matriz de imports permitidos.
2. Diagrama de dependencias.
3. Plan incremental de migración.
4. ADR actualizado y tests para las reglas puras.

Validación:
- Analizar imports automáticamente.
- Ejecutar tests de dominio y presentación pura sin Metro.
- Revisar que cada etapa preserve el comportamiento observable.
```

### Prompt 3. Preparar compilación reproducible en Windows

**Origen:** `docs/prompts.md`, §4 y §12.3; ADR-0008 y ADR-0009.

```text
Contexto:
La app se compila localmente con Expo prebuild y Gradle. Windows puede bloquear procesos nativos dentro de Documentos y las rutas largas pueden superar el límite tradicional. Necesito que otra persona pueda repetir la compilación sin depender de EAS.

Objetivo:
Crear una guía de compilación Android reproducible para development build y release.

Restricciones:
- La carpeta android es generada: no se edita a mano.
- La compilación nativa se realiza en una copia fuera de Documentos.
- La copia se sincroniza con exclusiones explícitas; no se debe excluir cualquier carpeta llamada android dentro de node_modules.
- Los secretos locales no se incluyen en Git ni en la guía.
- Antes de compilar deben pasar TypeScript, lint y tests.

Entregables:
1. Tabla de requisitos del equipo y versiones.
2. Pasos de sincronización, prebuild, Gradle, adb e instalación.
3. Diferencias entre debug conectado a Metro y release autónoma.
4. Diagnóstico de rutas largas, demonios de Gradle, Metro y dispositivos no autorizados.

Validación:
- Generar ambos APK.
- Instalar con adb install -r y conservar los datos.
- Registrar el resultado y la fecha de la compilación.
```

## 3. Datos y persistencia

### Prompt 1. Diseñar el modelo SQLite

**Origen:** `docs/prompts-aux.md`, §7; ADR-0020.

```text
Contexto:
Los datos viven principalmente en SQLite en el móvil. La galería conserva los archivos originales; DaSpot guarda índices y relaciones. El modelo incluye spots, medios, galería Global, marchas, recorridos, puntos GPS, fotos externas, consultas de Cerca y ajustes.

Objetivo:
Diseñar un esquema local que permita importar de forma incremental, asignar medios, reconstruir recorridos y consultar la historia sin duplicar fotos.

Restricciones:
- Usa identificadores estables de la galería para los medios.
- Distingue ubicación real del medio, asignación manual y posición interpolada por recorrido.
- Mantén Global separado de los spots creados por la persona.
- Documenta si una relación es lógica o una FOREIGN KEY real.
- Define índices para las consultas de mapa, fecha, spot y recorrido.

Entregables:
1. Diagrama ER con tipos, nulabilidad, PK, índices y relaciones.
2. DDL inicial y versión de esquema.
3. Tabla de migraciones y datos que deben conservarse.
4. Tests de asignación, periodos, recorridos y migraciones.

Validación:
- Crear el esquema desde cero.
- Migrar una base de cada versión admitida.
- Comprobar que una interrupción no deja la versión adelantada al esquema real.
```

### Prompt 2. Separar las posiciones GPS del trazado

**Origen:** `docs/prompts-aux.md`, §7; ADR-0082, ADR-0084 y ADR-0107.

```text
Contexto:
Sígueme debe conservar las posiciones GPS para situar fotos sin coordenadas y, al mismo tiempo, dibujar una línea legible. Guardar directamente solo la línea impediría recalcularla con otra precisión.

Objetivo:
Guardar todas las posiciones con hora y precisión, y generar el trazado a partir de ellas según el nivel elegido.

Restricciones:
- Los niveles de seguimiento son Medio, Preciso y Máximo.
- La precisión de dibujo de la ruta es independiente de la frecuencia de captura.
- Hay que filtrar saltos imposibles y suavizar el ruido sin mover artificialmente al usuario.
- Un tramo sin señal debe distinguirse de un desplazamiento real.
- Las posiciones son datos sensibles y no salen del móvil salvo que la persona genere un PDF.

Entregables:
1. Modelo de puntos GPS y trazado derivado.
2. Algoritmos para saltos, suavizado, interpolación y tramos sin señal.
3. Tests con errores, huecos, cambios de transporte y diferentes precisiones.
4. Texto de interfaz que indique cuándo no hay señal.

Validación:
- Una foto entre dos posiciones se sitúa por hora.
- Un hueco largo y lejano no se rellena inventando una posición.
- Una recta con dos precisiones produce líneas distintas a partir de los mismos puntos.
```

### Prompt 3. Diseñar migraciones sin pérdida de datos

**Origen:** `docs/adr/0020-migraciones-sqlite.md` y lista de antes de producción.

```text
Contexto:
El esquema ha pasado por varias versiones y desde v5 debe conservar los spots y las asignaciones. Las migraciones antiguas incluyen ALTER TABLE fuera de una transacción, lo que puede dejar una instalación parcialmente actualizada si la app se cierra.

Objetivo:
Hacer que las migraciones sean repetibles, atómicas y recuperables sin pedir al usuario que borre los datos.

Restricciones:
- No marques una versión como completada antes de aplicar todos sus cambios.
- Detecta columnas y tablas ya creadas antes de repetir una operación.
- Mantén la compatibilidad con instalaciones desde cada versión admitida.
- No pruebes sobre la base personal del usuario.

Entregables:
1. Inventario de esquemas de entrada y salida.
2. Migraciones transaccionales para los cambios pendientes.
3. Fixtures con datos representativos.
4. Test de interrupción, reintento y concurrencia con Sígueme.

Validación:
- Cada fixture llega a la versión actual sin perder filas.
- Repetir una migración no produce duplicate column.
- Una interrupción permite continuar desde un estado válido.
```

## 4. API y fuentes externas

### Prompt 1. Diseñar «Cerca» con fuentes abiertas

**Origen:** `docs/prompts-aux.md`, W3; ADR-0054, ADR-0056 y ADR-0059.

```text
Contexto:
Desde un spot o una ruta quiero consultar rutas, lugares y fotos cercanas. Las fuentes previstas son OpenStreetMap/Overpass, Wikimedia Commons, Wikidata y Mapillary. La consulta debe usar zonas aproximadas y respetar las licencias.

Objetivo:
Diseñar un caso de uso y adaptadores que combinen esas fuentes sin acoplar el dominio a una librería de red.

Restricciones:
- No envíes el punto exacto cuando una tesela aproximada resuelve la búsqueda.
- Valida HTTPS, dominios permitidos, enlaces y metadatos de licencia.
- Usa caché por teselas y precarga en segundo plano solo con el consentimiento vigente.
- No mezcles contenido externo guardado con contenido propio editable.
- Incluye atribución visible de OpenStreetMap, Commons y Mapillary cuando corresponda.

Entregables:
1. Contratos de datos para rutas, lugares y fotos.
2. Estrategia de teselas, caché, reintentos y límites de consulta.
3. Adaptadores separados para cada fuente.
4. Tests de parsing, filtrado, licencias, deduplicación y cercanía.

Validación:
- Una respuesta incompleta o maliciosa no rompe el mapa.
- Una URL no permitida se descarta.
- La misma consulta reutiliza caché y no revela la ubicación exacta.
```

### Prompt 2. Definir la publicación de mini webs

**Origen:** `docs/specs/spec-mini-web.md` y PRD transversal.

```text
Contexto:
La app debe permitir publicar un spot elegido y compartirlo con un enlace sin exigir que la persona receptora instale DaSpot. La propuesta usa Cloudflare Workers, D1 y R2, pero el backend todavía está pendiente.

Objetivo:
Definir un contrato API pequeño, seguro y observable para crear, consultar y retirar una publicación.

Restricciones:
- La primera publicación requiere confirmar el email.
- El enlace no debe ser adivinable ni indexable.
- La ubicación está oculta por defecto; también puede ser difuminada o exacta si se elige.
- Los archivos publicados se comprimen y se eliminan sus metadatos GPS.
- El servidor aplica límites de tamaño, número de archivos, duración y almacenamiento total.
- Las claves de R2 solo viven en el Worker.

Entregables:
1. OpenAPI con máximo tres operaciones principales y errores explícitos.
2. Modelo D1 para identidad, publicaciones y estado de subida.
3. Flujo de URLs firmadas para R2 e idempotencia por archivo.
4. Página pública móvil, denuncia de contenido y retirada.
5. Tests de autorización, límites, privacidad, reintento y borrado.

Validación:
- Una persona no confirmada no puede publicar.
- Un enlace retirado deja de servir el contenido.
- Una subida interrumpida continúa sin duplicar archivos.
- No aparece GPS en los ficheros descargados.
```

### Prompt 3. Definir privacidad antes de enviar datos

**Origen:** ADR-0055, ADR-0060 y hallazgos S21/S22/S26.

```text
Contexto:
DaSpot usa mapas, geocodificación y fuentes de Cerca que pueden recibir información de ubicación. El usuario debe saber qué se envía, a quién, con qué finalidad y cómo retirar el consentimiento.

Objetivo:
Diseñar un flujo de consentimiento informado, revocable y comprobado antes de cada envío.

Restricciones:
- No prometas que ningún dato sale del móvil si el mapa o Cerca hacen peticiones de red.
- Separa el consentimiento de Cerca del funcionamiento básico del mapa.
- El tutorial no puede forzar la aceptación ni activar una precarga al avanzar.
- El texto debe mencionar proveedores, datos aproximados y finalidad.
- El consentimiento debe poder retirarse desde Ajustes.

Entregables:
1. Inventario de datos y destinatarios por función.
2. Texto de aviso y traducciones.
3. Estado persistente de aceptación y revocación.
4. Tests de aceptar, rechazar, revocar, reiniciar y precargar.

Validación:
- Rechazar bloquea las consultas de Cerca.
- Revocar bloquea también las precargas pendientes.
- El tutorial sigue siendo utilizable sin aceptar Cerca.
```

## 5. Historias de usuario y diseño

### Prompt 1. Convertir requisitos en historias comprobables

**Origen:** ADR-0119 y documentos funcionales de `docs/specs/`.

```text
Contexto:
El producto tiene requisitos para Global, spots, rutas, mapa, SpotCam, Sígueme, PDF y mini webs. Las historias deben servir tanto para producto como para ingeniería y QA.

Objetivo:
Convertir cada requisito en una historia de usuario clara, con criterios verificables y escenarios de comportamiento.

Formato obligatorio:
Como [tipo de persona], quiero [acción], para [valor].

Para cada historia añade:
- prioridad y estado real;
- criterios de aceptación observables;
- escenarios CUANDO… ENTONCES…;
- fuente de datos o permiso necesario;
- test automático, prueba móvil o razón de pendiente.

Restricciones:
- No mezcles en una historia funciones independientes.
- No declares «hecho» si solo existe código sin validación en dispositivo.
- Distingue el comportamiento actual de la fase 2.

Validación:
- Una tercera persona puede convertir la historia en tareas sin pedir contexto adicional.
- Cada criterio tiene una forma concreta de comprobarse.
```

### Prompt 2. Diseñar el mapa como punto de entrada

**Origen:** `docs/prompts.md`, §12.2; ADR-0067 y ADR-0070.

```text
Contexto:
El mapa es la pantalla principal. El panel deslizante permite entrar en Global, Mis spots, Mis rutas y Guardados sin ocultar la zona geográfica. Las pantallas de gestión siguen existiendo, pero el flujo habitual parte del mapa.

Objetivo:
Diseñar una navegación donde la persona pueda crear, elegir, consultar y abandonar un spot o ruta con pocos toques y sin perder el contexto espacial.

Restricciones:
- No elimines pantallas existentes; reorganiza sus entradas.
- Al elegir un spot o ruta, limpia el mapa para mostrar solo lo relevante y conserva una salida clara.
- La chincheta permanece en el punto del spot o la salida de la ruta.
- El panel, los botones y las atribuciones no deben tapar las fotos ni el recorrido.
- Las decisiones visuales deben pasar por una pregunta con opciones antes de implementarse.

Entregables:
1. Flujo de navegación y estados del mapa.
2. Boceto del panel y de los estados vacío, Global, spot elegido y ruta elegida.
3. Reglas de encuadre, retorno y selección.
4. ADR y tests de dominio para lo que se pinta.

Validación:
- Crear desde pulsación larga devuelve al mapa con el elemento elegido.
- Dejar un elemento devuelve todos los elementos sin perder la posición esperada.
- El mapa conserva fluidez con muchos marcadores.
```

### Prompt 3. Integrar SpotCam sin romper el contexto

**Origen en el proyecto fuente:** `docs/prd/spotcam.md`; ADR-0113, ADR-0142 y ADR-0153.

```text
Contexto:
La persona quiere hacer una foto o vídeo desde un spot, una ruta o Global sin abandonar DaSpot. La cámara debe conservar el contexto de la captura y guardar el medio en el álbum DaSpot.

Objetivo:
Integrar SpotCam como una experiencia de captura dentro de la app y aislar el acceso a la cámara mediante un adaptador.

Restricciones:
- Mantén la fila inferior con el nombre del spot o ruta y una salida «Volver al mapa».
- Incluye FOTO/VÍDEO, flash, silencio, zoom, cámara frontal y miniatura de la última captura.
- La ubicación se obtiene del móvil; si no llega a tiempo, usa la última posición válida según la regla documentada.
- Si la captura está fuera del radio, informa de que seguirá en el spot pero conservará su ubicación real.
- No abras la cámara del sistema desde DaSpot.
- No escribas coordenadas en el archivo si el diseño decidido las conserva como metadato de la galería.

Entregables:
1. Contrato CamaraPort y adaptador expo-camera.
2. Caso de uso para guardar y asignar la captura.
3. Interfaz de SpotCam y retorno al mapa.
4. Tests de parámetros, asignación y estados de captura.

Validación:
- La foto queda en el álbum y en el spot/ruta correcto.
- Volver al mapa conserva selección y estado de marcha.
- Una captura fuera del radio no pierde su ubicación real.
```

## 6. Calidad, seguridad y entrega

### Prompt 1. Revisar código y arquitectura con criterio de producto

**Origen:** `docs/prompts-aux.md`, W5 y revisión de arquitectura n.º 3.

```text
Contexto:
El proyecto tiene revisiones adversariales, ADR, PRD y una lista de antes de producción. No todos los problemas de arquitectura tienen el mismo impacto: algunos bloquean una publicación y otros solo aumentan la deuda técnica.

Objetivo:
Revisar código y arquitectura con dos análisis independientes y priorizar las correcciones por impacto real.

Para cada hallazgo informa:
- fichero y línea;
- escenario reproducible;
- impacto en datos, seguridad, rendimiento, mantenimiento o experiencia;
- severidad y criterio usado;
- corrección mínima viable;
- riesgo de no corregirlo;
- test o evidencia que cerraría el hallazgo.

Restricciones:
- No confundas pureza arquitectónica con un bloqueo de producción.
- Comprueba cada afirmación contra el código actual.
- No marques un hallazgo como corregido solo porque existe un ADR.

Entregables:
1. Revisión de código.
2. Revisión de arquitectura.
3. Síntesis priorizada por etapas.
4. Actualización de ADR, tests y lista de antes de producción.
```

### Prompt 2. Aplicar OWASP MASVS y privacidad

**Origen:** ADR-0055, ADR-0120 y `docs/seguridad/owasp/` del origen. En esta entrega lo he dejado en [seguridad y privacidad](docs/seguridad/README.md), con la [matriz de seguridad](docs/matriz_seguridad.md) y los documentos OWASP seleccionados.

```text
Contexto:
DaSpot maneja fotos, coordenadas, permisos, notificaciones, cámara, micrófono, almacenamiento local y enlaces profundos. Necesito revisar seguridad con una cadencia completa y revisiones parciales cuando cambien grupos concretos.

Objetivo:
Evaluar la app con OWASP MASVS v2.1, perfil MAS-L1 más privacidad, y Mobile Top 10 2024.

Alcance mínimo:
- autenticación e identidad;
- almacenamiento y copias de seguridad;
- red y TLS;
- criptografía y secretos;
- permisos y plataforma;
- resiliencia y datos sensibles;
- enlaces, notificaciones y dependencias.

Para cada hallazgo añade:
- referencia MASVS o Mobile Top 10;
- escenario de ataque o incumplimiento;
- evidencia en código o APK;
- severidad;
- mitigación y estado.

Validación:
- Revisión completa cada 15 días como máximo.
- Revisión por grupos después de tocar permisos, red, almacenamiento, enlaces o dependencias.
- Actualizar el índice y cerrar el hallazgo solo con evidencia.
- Relacionar cada hallazgo con la matriz de seguridad y con la lista de antes de producción cuando pueda bloquear una release.
```

### Prompt 3. Cerrar una rama con evidencia

**Origen:** `docs/prompts.md`, §§18–23; ADR-0123, ADR-0133 y ADR-0150.

```text
Contexto:
Cada desarrollo se trabaja en una rama desde develop. El cierre debe dejar una historia reproducible: cambios, tests, commit, merge local y estado de la rama. No se debe crear una PR ni hacer push salvo que se pida expresamente.

Objetivo:
Cerrar el desarrollo de forma segura y dejar actualizado el documento de continuidad.

Pasos obligatorios:
1. Revisar el diff y los cambios de documentación.
2. Ejecutar TypeScript, lint y npm test.
3. Ejecutar o documentar la prueba en móvil cuando aplique.
4. Crear el commit con un mensaje claro y sin atribuciones externas.
5. Fusionar con develop solo cuando se haya pedido.
6. Comprobar que la rama está realmente integrada.
7. Pedir permiso antes de borrarla localmente.
8. Añadir a prompts.md la petición textual de commit, merge, push o borrado cuando corresponda.
9. Actualizar reanudar-sesion.md, ADR, PRD, tests y problemas resueltos.

Validación:
- No queda una corrección sin registrar.
- develop contiene todos los cambios que se declaran cerrados.
- La documentación permite retomar el trabajo sin reconstruir la conversación.
```

### Prompt 4. Lanzar una revisión adversarial de la sesión

**Origen:** `docs/prompts-aux.md`, W5; `/cerrar-sesion` y las revisiones RA-001 a RA-009.

```text
Contexto:
Acabo de terminar una sesión de DaSpot y necesito comprobarla con una mirada independiente. El revisor no debe confiar en mi explicación ni asumir que el cambio funciona porque las pruebas básicas pasan. Tiene que leer el estado real de la rama, el diff, el PRD, los ADR relacionados, los tests y la documentación que he tocado.

Objetivo:
Intentar rechazar lo hecho encontrando fallos reproducibles de producto, lógica, datos, pruebas, seguridad, documentación o experiencia de usuario. La revisión juzga el trabajo de esta sesión; no debe fingir que ha auditado toda la aplicación.

Restricciones:
- Trabaja en solo lectura: no corrijas código, no cambies tests y no borres hallazgos.
- Cita fichero y línea, escenario de reproducción, impacto y severidad.
- Distingue un fallo nuevo de un problema que ya estaba abierto en otra revisión.
- Comprueba también lo que no se ha hecho: migraciones, permisos, estados vacíos, errores, accesibilidad, enlaces, documentación y pruebas de móvil cuando apliquen.
- Si no puedes comprobar algo, marca «Sin verificar» y explica qué evidencia falta.

Entregables:
1. Informe `RA-NNN` con veredicto ACEPTADO o RECHAZADO.
2. Tabla de hallazgos con prioridad, evidencia, riesgo y corrección mínima.
3. Lista de bloqueos para `docs/antes-de-produccion.md`.
4. Resumen para `docs/reanudar-sesion.md`, incluyendo decisiones pendientes.

Validación:
- Cada hallazgo se puede localizar y reproducir a partir del informe.
- Los hallazgos críticos o altos bloquean el veredicto hasta que se decida qué hacer.
- El informe no mezcla cambios de otras sesiones ni oculta incertidumbres.
- La siguiente sesión puede corregirlo sin volver a reconstruir la conversación.
```

### Prompt 5. Revisar código y arquitectura con agentes independientes

**Origen:** `docs/prompts-aux.md`, `/revision-codigo-arquitectura`; `docs/reports/README.md` y ADR-0152.

```text
Contexto:
Necesito revisar el estado real del código frente al PRD, los ADR y las capas declaradas. La revisión debe separar dos preguntas: si el código tiene problemas concretos y si la arquitectura que hemos decidido se conserva en los imports, los casos de uso y los adaptadores.

Objetivo:
Lanzar dos agentes sin contexto compartido: uno escribe el informe de código y arquitectura; otro solo recibe esos informes y el código, contrasta sus afirmaciones y escribe una síntesis verificable.

Alcance:
- métricas de tamaño y complejidad, errores, `any`, aserciones y duplicación;
- principios SOLID, KISS, DRY y YAGNI;
- capas, imports permitidos, ciclos, puertos y adaptadores;
- ADR vigentes, decisiones sustituidas y consecuencias pendientes;
- cobertura de tests, TypeScript, lint y diferencias desde el commit indicado;
- impacto visible en producto, seguridad, mantenimiento y publicación.

Proceso:
1. Si se indica `desde <commit>`, usa ese rango; si no, deja claro qué estado has revisado.
2. El primer agente escribe `code-review.md` y `architecture-review.md` con hallazgos `COD-NNN` y `ARQ-NNN`.
3. El segundo agente contrasta recuentos, líneas, comandos y referencias; descarta datos que no pueda confirmar.
4. La síntesis clasifica el estado, el plan por etapas, lo que necesita una decisión y lo que queda fuera de alcance.
5. No se toca código durante la revisión.

Entregables:
- `docs/reports/<AAAA-MM-DD>/code-review.md`;
- `docs/reports/<AAAA-MM-DD>/architecture-review.md`;
- `docs/reports/<AAAA-MM-DD>/synthesis-review.md`;
- actualización del índice sin reescribir informes históricos.

Validación:
- Los tres informes enlazan su anterior, pareja y síntesis.
- Cada cifra importante tiene comando, fichero y línea o se marca como no verificada.
- La síntesis confirma las discrepancias del primer agente antes de proponer correcciones.
- Se aplican los umbrales vigentes: aviso desde 400 líneas, alarma desde 800, como máximo 10 `useState` y 5 `useEffect` por componente.
```

### Prompt 6. Verificar la síntesis antes de corregir

**Origen:** `docs/reports/README.md`, `adversarial-synthesis-verifier` y los informes de 2026-11-20, 2026-11-22 y 2026-12-03.

```text
Contexto:
Tengo un informe de código y otro de arquitectura que pueden contener recuentos incorrectos, conclusiones repetidas o hallazgos que ya estaban resueltos. Antes de abrir tareas o modificar la aplicación necesito una síntesis independiente y trazable.

Objetivo:
Contrastar cada afirmación importante con el código, Git, tests, PRD y ADR. Quiero una síntesis que me diga qué es cierto, qué discrepa, qué impide publicar y qué corrección tiene más valor.

Método:
- Lee solo los dos informes, el código y las fuentes de decisión necesarias; no uses la conversación del revisor.
- Repite los comandos que sustentan métricas, imports, líneas, tests y estado de los commits.
- Mantén los IDs `COD-NNN` y `ARQ-NNN`; si el mismo problema aparece en ambos informes, enlázalos.
- Separa correcciones completas, parciales, pendientes, decisiones del usuario y elementos fuera de alcance.
- No corrijas código ni cambies el veredicto para hacer que los números cuadren.

Entregables:
1. Veredictos de código y arquitectura con severidad.
2. Tabla de afirmaciones contrastadas, evidencia y resultado.
3. Plan de corrección por etapas, empezando por lo que bloquea producción.
4. Estado de cada hallazgo, decisiones que necesito tomar y pruebas que cerrarán el riesgo.

Validación:
- La síntesis es reproducible por otra persona con los mismos ficheros y comandos.
- Las discrepancias quedan explicadas, no escondidas.
- El índice y la síntesis anterior conservan su histórico.
- Solo después de esta verificación se crean tickets, ADR o cambios de código.
```

## 7. Integración y trazabilidad

### Prompt 1. Crear tickets desde requisitos y hallazgos

**Origen:** `docs/prompts-aux.md`, W5; `docs/antes-de-produccion.md`.

```text
Contexto:
Tengo requisitos pendientes de mini webs y hallazgos de seguridad, datos y experiencia. Necesito convertirlos en trabajo ejecutable sin perder la relación con el requisito original.

Objetivo:
Crear tickets de backend, frontend y base de datos con suficiente detalle para que otra persona pueda implementarlos.

Cada ticket debe incluir:
- problema y valor para la persona usuaria;
- RF, ADR o hallazgo de origen;
- alcance y dependencias;
- cambios técnicos esperados;
- criterios de aceptación;
- datos, permisos y riesgos;
- tests unitarios, integración y móvil;
- definición de terminado.

Restricciones:
- No inventes estados de ejecución.
- Distingue trabajo ya construido, trabajo parcialmente validado y trabajo pendiente.
- Si falta una decisión de diseño, formula la pregunta antes de cerrar el ticket.

Validación:
- Cada ticket puede enlazarse a un requisito o hallazgo.
- Cada criterio tiene una comprobación concreta.
- El ticket no depende de contexto oculto en la conversación.
```

### Prompt 2. Documentar una integración de Git

**Origen:** `docs/prompts.md`, §18.1; ADR-0121, ADR-0122 y ADR-0123.

```text
Contexto:
Al principio trabajaba con ramas y pull requests; después decidí gestionar las ramas y los merges en local. Necesito que la documentación diferencie una PR real de un merge local.

Objetivo:
Registrar una integración de forma que se pueda reconstruir qué se pidió, qué cambió y cómo se validó.

Incluye:
- petición original;
- rama de trabajo y base;
- commit o commits relevantes;
- tests ejecutados y resultado;
- merge y destino;
- estado de la rama después del merge;
- push o PR solo si se pidió expresamente.

Restricciones:
- No llames PR a un merge local.
- No afirmes que una rama se borró si no se comprobó que está fusionada.
- No añadas atribuciones a una IA o modelo.

Validación:
- El registro coincide con la historia local.
- La documentación de continuidad permite continuar desde develop.
```

### Prompt 3. Preparar una sesión reanudable

**Origen:** `docs/prompts.md`, §11.9 y `docs/reanudar-sesion.md`.

```text
Contexto:
El desarrollo puede continuar en otra sesión, modelo o plataforma. La persona que retome el trabajo necesita saber qué se decidió, qué se implementó, qué falló, qué queda pendiente y dónde comprobar cada afirmación.

Objetivo:
Actualizar un único documento de continuidad, exhaustivo pero accionable.

Incluye:
- estado actual del producto;
- rama y commit de referencia;
- cambios de la sesión;
- tests y comprobaciones realizadas;
- problemas abiertos y su reproducción;
- PRD, ADR, tickets y revisiones relacionados;
- instrucciones de arranque y comandos seguros;
- siguiente paso recomendado y decisiones que requieren respuesta.

Restricciones:
- No ocultes fallos ni presentes planes como trabajo terminado.
- No dupliques información contradictoria en varios documentos.
- Enlaza la fuente concreta de cada decisión.

Validación:
- Otra persona puede retomar el trabajo leyendo solo este documento y las fuentes enlazadas.
- El estado de la rama, los tests y los pendientes coincide con el repositorio.
```
