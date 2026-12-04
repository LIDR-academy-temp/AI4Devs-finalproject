# Spec Delta

## Purpose

Permite ilustrar una inmersión con hasta cinco fotos tal como salen del móvil o de la cámara, mostrándolas en cualquier navegador, sin exponer los datos que llevan incrustados y solo a quien tiene permiso para verlas.

## ADDED Requirements

### Requirement: Adjuntar fotos
Al crear o editar una inmersión, el buceador SHALL poder adjuntar hasta 5 fotos JPEG, PNG o HEIC de hasta 5 MB cada una, sin convertirlas antes, eligiendo varias a la vez de su galería o haciendo una con la cámara. Las fotos MUST ser opcionales (RF-16, HU-22 CA-1 a CA-5).

#### Scenario: Hasta cinco
- **WHEN** un buceador adjunta 5 fotos de hasta 5 MB y guarda
- **THEN** se guardan y se ven en la ficha

#### Scenario: Foto de iPhone
- **WHEN** un buceador adjunta una foto HEIC sin convertirla y guarda
- **THEN** se admite y se ve en cualquiera de los navegadores soportados

#### Scenario: Justo en el límite
- **WHEN** se adjunta una foto de exactamente 5 MB
- **THEN** se admite

#### Scenario: Sin fotos
- **WHEN** un buceador guarda una inmersión sin fotos
- **THEN** la inmersión se crea igualmente

#### Scenario: Galería o cámara
- **GIVEN** un buceador en el móvil
- **WHEN** añade fotos
- **THEN** puede elegir varias de su galería a la vez o hacer una en ese momento

### Requirement: Rechazo de fotos con motivo
El sistema MUST rechazar una foto de más de 5 MB, una que supere el máximo de 5 por inmersión, un archivo que no sea JPEG, PNG ni HEIC y una foto que no se pueda abrir, indicando de cada una cuál es y por qué, en el idioma de la interfaz. De una selección SHALL entrar las válidas que quepan, por orden. MUST conservarse lo escrito y las fotos ya añadidas (RF-16, HU-23).

#### Scenario: Demasiado grande
- **WHEN** un buceador intenta adjuntar una foto de más de 5 MB
- **THEN** se rechaza y se indica que supera el máximo de 5 MB

#### Scenario: La sexta
- **GIVEN** una inmersión con 5 fotos
- **WHEN** el buceador intenta añadir otra
- **THEN** se rechaza y se indica que el máximo son 5

#### Scenario: Formato no admitido
- **WHEN** un buceador intenta adjuntar un GIF, un PDF, un RAW o un vídeo
- **THEN** se rechaza y se indican los formatos admitidos

#### Scenario: Archivo dañado
- **WHEN** un buceador adjunta una foto que no se puede abrir
- **THEN** se rechaza y se le explica, al adjuntarla o, si solo se puede comprobar en el servidor, al guardar

#### Scenario: Varias a la vez
- **WHEN** un buceador selecciona a la vez fotos válidas y no válidas
- **THEN** entran las válidas y de cada rechazada se dice cuál es y por qué

#### Scenario: Más de las que caben
- **GIVEN** una inmersión con 3 fotos
- **WHEN** el buceador selecciona 4 válidas
- **THEN** entran las 2 primeras y se le informa de que las otras no caben

#### Scenario: No se pierde nada
- **WHEN** a un buceador se le rechaza una foto
- **THEN** conserva lo escrito y las fotos ya añadidas, y puede guardar

#### Scenario: Comprobación en el servidor
- **WHEN** llega al servidor una foto de más de 5 MB, que no es una imagen admitida o que haría pasar de 5 la inmersión, aunque la pantalla no lo hubiera permitido
- **THEN** el servidor la rechaza sin guardarla

### Requirement: Subida al guardar
Al guardar, el sistema SHALL guardar primero la inmersión y después subir sus fotos nuevas, mostrando que la subida está en curso. Si una foto no se puede subir, la inmersión MUST quedar guardada con las demás, se SHALL indicar cuál ha fallado y por qué, y se SHALL poder reintentar en el momento o volver a añadirla editando. Un reintento MUST NOT duplicar una foto (RF-16, HU-22 CA-11 a CA-13).

#### Scenario: Subida en curso
- **WHEN** un buceador guarda una inmersión con fotos
- **THEN** ve que las fotos se están subiendo

#### Scenario: Una foto falla
- **GIVEN** una inmersión nueva con tres fotos, una de ellas dañada
- **WHEN** el buceador guarda
- **THEN** la inmersión se guarda con las otras dos, se indica qué foto ha fallado y por qué, y puede volver a añadirla editando

#### Scenario: Subida interrumpida
- **GIVEN** un buceador cuya conexión se corta mientras se suben las fotos
- **WHEN** termina el guardado
- **THEN** se le avisa de qué fotos no se han subido, conserva lo escrito y esas fotos, y puede reintentarlo

#### Scenario: Reintento sin duplicados
- **GIVEN** una foto que llegó al servidor pero cuya respuesta se perdió
- **WHEN** se reintenta su subida
- **THEN** la inmersión tiene esa foto una sola vez

### Requirement: Quitar fotos
El buceador SHALL poder quitar una foto antes de guardar o al editar una inmersión guardada. Al guardar, la foto quitada MUST dejar de verse, borrarse y dejar sitio para otra (RF-19, HU-22 CA-7).

#### Scenario: Quitar al editar
- **GIVEN** una inmersión guardada con 5 fotos
- **WHEN** el buceador quita una, añade otra y guarda
- **THEN** la quitada deja de verse y la nueva se guarda

#### Scenario: Quitar antes de guardar
- **GIVEN** un buceador que ha añadido una foto a una inmersión sin guardar
- **WHEN** la quita y guarda
- **THEN** la inmersión se guarda sin esa foto

### Requirement: Orden de las fotos
Las fotos SHALL mostrarse en el orden en que se añadieron, sin poder reordenarse. La primera de ese orden es la que SHALL usarse como imagen de la vista previa al compartir (RF-16, RF-45, HU-22 CA-8).

#### Scenario: Orden
- **GIVEN** una inmersión a la que se añadieron las fotos A, B y C, en ese orden
- **WHEN** se abre la ficha
- **THEN** aparecen en el orden A, B y C, sin opción de reordenarlas

#### Scenario: Primera tras quitar
- **GIVEN** una inmersión con las fotos A, B y C
- **WHEN** se quita A y se añade D
- **THEN** el orden pasa a ser B, C y D, y B es la primera

### Requirement: Fotos sin datos incrustados y bien orientadas
Las fotos SHALL mostrarse con la orientación con la que se hicieron. MUST NOT poder obtenerse desde la aplicación los datos incrustados en ellas, como dónde, cuándo o con qué aparato se hicieron. El archivo original MUST NOT guardarse (RF-16, HU-22 CA-6, CA-9).

#### Scenario: Orientación
- **WHEN** se adjunta una foto hecha en vertical con el móvil
- **THEN** en la aplicación aparece en vertical

#### Scenario: Datos ocultos
- **GIVEN** una foto que lleva dentro las coordenadas GPS y el modelo de cámara
- **WHEN** otra persona la descarga desde la aplicación
- **THEN** el archivo descargado no contiene esos datos

### Requirement: Acceso a las fotos con permisos
Las fotos MUST servirse solo a través del servidor, comprobando en cada petición que quien las pide puede ver la inmersión. Las fotos de una inmersión privada MUST ser accesibles solo para su autor, tampoco para un administrador. Una foto sin permiso MUST responderse igual que una foto que no existe (RNF-6, HU-22 CA-10).

#### Scenario: Privada
- **GIVEN** las fotos de una inmersión privada
- **WHEN** otra persona con sesión, administrador incluido, abre su dirección directa
- **THEN** no las ve, y recibe lo mismo que con una foto inexistente

#### Scenario: Sin sesión
- **WHEN** alguien sin sesión abre la dirección directa de una foto
- **THEN** no la ve, salvo las excepciones de la vista previa pública que defina otra especificación

#### Scenario: Su autor
- **WHEN** el autor abre las fotos de su inmersión, pública o privada
- **THEN** las ve

### Requirement: Fotos en el formulario y en la ficha
El formulario SHALL mostrar las fotos actuales y las añadidas, con la opción de quitarlas. La ficha SHALL mostrar las fotos de la inmersión, cada una con un texto alternativo automático del tipo «Foto 1 de» seguido del título, en el idioma de la interfaz, sin que el autor tenga que escribirlo (HU-22 CA-14, HU-26 CA-3).

#### Scenario: Editar con fotos
- **WHEN** un buceador abre la edición de una inmersión con fotos
- **THEN** ve sus fotos actuales en orden, cada una con la opción de quitarla

#### Scenario: Texto alternativo
- **GIVEN** una inmersión titulada «Medas norte» con dos fotos
- **WHEN** un lector de pantalla llega a la segunda
- **THEN** anuncia «Foto 2 de Medas norte»

### Requirement: Borrado de las fotos
Al eliminar una inmersión o al darse de baja su autor, sus fotos MUST dejar de ser accesibles en el mismo momento y sus archivos MUST borrarse del almacenamiento (RF-9, RF-20, HU-28 CA-6).

#### Scenario: Eliminar la inmersión
- **GIVEN** una inmersión con fotos
- **WHEN** su autor la elimina
- **THEN** sus fotos dejan de ser accesibles y sus archivos se borran

#### Scenario: Baja
- **GIVEN** un buceador con inmersiones con fotos
- **WHEN** completa la baja
- **THEN** ninguna de sus fotos es accesible y sus archivos se borran
