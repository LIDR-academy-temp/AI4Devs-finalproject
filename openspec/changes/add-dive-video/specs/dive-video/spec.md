# Spec Delta

## Purpose

Permite enlazar a una inmersión un vídeo de YouTube o Vimeo y verlo dentro de su ficha, sin conectar con la plataforma hasta que quien la ve decide reproducirlo.

## ADDED Requirements

### Requirement: Enlace de vídeo opcional
Al crear o editar una inmersión, el buceador SHALL poder indicar un único enlace de vídeo de YouTube o Vimeo, sustituirlo por otro o quitarlo. El enlace MUST ser opcional y una inmersión MUST NOT tener más de uno (RF-17, HU-24 CA-1, CA-3 a CA-5).

#### Scenario: Añadir
- **WHEN** un buceador añade el enlace de un vídeo de YouTube y guarda
- **THEN** la inmersión queda con ese vídeo

#### Scenario: Un solo vídeo
- **GIVEN** una inmersión con un enlace de vídeo
- **WHEN** el buceador quiere añadir otro
- **THEN** solo puede sustituir el que tiene por el nuevo

#### Scenario: Opcional
- **WHEN** un buceador guarda una inmersión sin vídeo
- **THEN** la inmersión se crea y la ficha no muestra reproductor

#### Scenario: Cambiar o quitar
- **GIVEN** una inmersión con vídeo
- **WHEN** el buceador cambia el enlace por otro, o lo borra, y guarda
- **THEN** la ficha muestra el vídeo nuevo, o deja de mostrar reproductor

### Requirement: Enlaces admitidos
El sistema SHALL admitir los enlaces a un vídeo de YouTube o de Vimeo en las formas que dan sus botones de compartir y sus páginas, incluidos los enlaces cortos y los Shorts de YouTube. MUST rechazar, explicando el motivo, los enlaces de otras plataformas y los que no son de un vídeo concreto. El servidor MUST aplicar las mismas reglas (RF-17, HU-24 CA-2, CA-6, CA-7).

#### Scenario: Formas del enlace
- **WHEN** se pega un enlace del tipo `https://www.youtube.com/watch?v=…`, `https://youtu.be/…`, `https://youtube.com/shorts/…` o `https://vimeo.com/…`, con o sin parámetros añadidos por el botón de compartir
- **THEN** se admite

#### Scenario: Otra plataforma
- **WHEN** se intenta añadir un enlace de otra plataforma de vídeo o de cualquier otra web
- **THEN** se rechaza y se explica que solo valen YouTube y Vimeo

#### Scenario: No es un vídeo
- **WHEN** se intenta añadir el enlace a un canal, a una lista de reproducción o a la portada de YouTube o Vimeo
- **THEN** se rechaza y se pide el enlace de un vídeo

#### Scenario: Momento de inicio
- **WHEN** se añade un enlace que indica un momento de inicio
- **THEN** se admite, y el vídeo empieza desde el principio

#### Scenario: Comprobación en el servidor
- **WHEN** llega al servidor una inmersión con un enlace que no es de un vídeo de YouTube o Vimeo
- **THEN** el servidor la rechaza indicando el motivo

### Requirement: Reproductor diferido en la ficha
La ficha de una inmersión con vídeo SHALL ofrecer reproducirlo dentro de la propia ficha. Hasta que la persona lo pulse, el reproductor de la plataforma MUST NOT cargarse ni conectarse con ella de ninguna forma, y se SHALL avisar de que al reproducirlo se conectará con YouTube o Vimeo. El vídeo MUST NOT empezar solo (RF-17, HU-24 CA-1, CA-9, CA-10).

#### Scenario: Antes de pulsar
- **WHEN** se abre la ficha de una inmersión con vídeo de YouTube
- **THEN** el navegador no hace ninguna petición a YouTube y se muestra el aviso de que al reproducir se conectará con YouTube

#### Scenario: Sin reproducción automática
- **WHEN** se abre una ficha con vídeo
- **THEN** el vídeo no empieza hasta que se pulsa

#### Scenario: Reproducir
- **WHEN** la persona pulsa para reproducir
- **THEN** el vídeo se reproduce dentro de la ficha

#### Scenario: Con el teclado
- **WHEN** una persona que usa solo el teclado llega al vídeo y lo activa
- **THEN** el vídeo se reproduce, y el control tiene un nombre que indica la plataforma

### Requirement: Vídeo no disponible
Si al reproducir resulta que el vídeo se ha borrado, es privado o no permite verse fuera de su plataforma, la ficha SHALL avisar de que no se puede reproducir y el resto de la ficha MUST verse con normalidad (HU-24 CA-8).

#### Scenario: Vídeo borrado
- **GIVEN** una inmersión cuyo vídeo se ha borrado de YouTube
- **WHEN** se pulsa para reproducirlo desde la ficha
- **THEN** se avisa de que no se puede reproducir y el resto de la ficha se ve con normalidad

### Requirement: El vídeo sigue en su plataforma
Al eliminar una inmersión, su enlace MUST desaparecer con ella, y el vídeo MUST NOT verse afectado en su plataforma (HU-28 CA-6).

#### Scenario: Eliminar una inmersión con vídeo
- **WHEN** el autor elimina una inmersión con vídeo
- **THEN** el enlace deja de existir en ScubaLog y ScubaLog no hace ninguna acción sobre el vídeo en su plataforma
