# Spec Delta

## Purpose

Fija qué se ve de una inmersión compartida en el mensaje de WhatsApp o Facebook y al abrir su enlace sin sesión, cómo se llega a la ficha tras identificarse, y qué se ve cuando la inmersión ya no está disponible.

## ADDED Requirements

### Requirement: Vista previa en el mensaje
Cuando se publica el enlace de una inmersión disponible en WhatsApp o Facebook, el mensaje SHALL mostrar una vista previa con el título tal como se escribió, la primera foto y el país en el idioma que usaba el autor al compartir. Si no tiene fotos, SHALL usarse una imagen genérica de ScubaLog. La vista previa SHALL permitir saber que procede de ScubaLog (RF-45, RF-58, HU-56 CA-1, CA-2, CA-5, CA-6, CA-11).

#### Scenario: Qué muestra
- **GIVEN** una inmersión pública titulada «Blue Hole» con fotos, en Egipto, compartida por un autor con la interfaz en español
- **WHEN** se publica el enlace en WhatsApp
- **THEN** la vista previa muestra «Blue Hole», la primera foto, «Egipto» y el nombre ScubaLog

#### Scenario: Sin imagen propia
- **WHEN** se publica el enlace de una inmersión sin fotos
- **THEN** la vista previa muestra el título, el país y la imagen genérica de ScubaLog

#### Scenario: Idioma del autor
- **GIVEN** la misma inmersión compartida por su autor con la interfaz en inglés
- **WHEN** se publica el enlace
- **THEN** el país aparece como «Egypt» y el título sin traducir

### Requirement: Nada más en la vista previa del mensaje
La vista previa del mensaje MUST NOT incluir notas, compañero, centro, punto del mapa, otras fotos, el vídeo ni quién es el autor. La foto MUST NOT contener datos incrustados sobre dónde ni con qué aparato se hizo. SHALL funcionar con una primera foto de cualquiera de los formatos y tamaños admitidos (RF-16, RF-46, HU-56 CA-3, CA-4, CA-10).

#### Scenario: Nada más
- **WHEN** se lee la página que leen WhatsApp y Facebook para preparar la vista previa
- **THEN** sus etiquetas solo contienen el título, el país, la imagen, el nombre ScubaLog y el enlace

#### Scenario: Foto sin datos ocultos
- **GIVEN** una primera foto subida con su ubicación y el modelo de móvil incrustados
- **WHEN** se descarga la imagen de la vista previa
- **THEN** no contiene esos datos

#### Scenario: Cualquier foto admitida
- **GIVEN** inmersiones cuya primera foto es un HEIC vertical, un PNG con transparencia y un JPEG de 5 MB
- **WHEN** se pide la imagen de la vista previa de cada una
- **THEN** se obtiene una imagen válida para WhatsApp y Facebook en los tres casos

### Requirement: Vista previa tras editar
Al volver a compartir una inmersión cuyo título, primera foto o país han cambiado, la vista previa del nuevo mensaje SHALL reflejar el cambio. Los mensajes ya enviados MAY conservar la anterior (HU-56 CA-7, CA-8).

#### Scenario: Después de editar
- **GIVEN** una inmersión compartida que su autor retitula
- **WHEN** la vuelve a compartir
- **THEN** la vista previa del nuevo mensaje muestra el título nuevo

### Requirement: Vista previa para el visitante
Quien abre sin sesión el enlace de una inmersión disponible SHALL ver una vista previa con el título, la primera foto (o la genérica) y el país, una frase que explique qué es ScubaLog y una invitación a registrarse o iniciar sesión para ver la ficha completa. MUST NOT ver ningún otro dato, otras fotos, el vídeo, el punto ni el autor, y cualquier otro contenido SHALL pedirle identificarse (RF-7, RF-46, HU-57 CA-1 a CA-5, CA-10).

#### Scenario: Ver la vista previa
- **GIVEN** una persona sin sesión con el enlace de una inmersión pública
- **WHEN** lo abre
- **THEN** ve el título, la primera foto, el país, una frase sobre qué es ScubaLog y los botones «Crear cuenta» e «Iniciar sesión»

#### Scenario: Nada más
- **WHEN** un visitante recorre la vista previa, o pide al servidor sus datos
- **THEN** no obtiene otros datos, otras fotos, el vídeo, el punto ni el autor

#### Scenario: Resto protegido
- **WHEN** un visitante en la vista previa intenta abrir otra pantalla o la segunda foto de la inmersión
- **THEN** se le pide iniciar sesión o registrarse, o no la obtiene

#### Scenario: Sin imagen
- **WHEN** el visitante abre el enlace de una inmersión sin fotos
- **THEN** ve el título, el país y la imagen genérica

### Requirement: Idioma, móvil y fallos de la vista previa del visitante
La vista previa SHALL aparecer en español o en inglés según el idioma del navegador, en inglés si no es ninguno de los dos, y SHALL permitir cambiar de idioma. Con 360 px de ancho MUST NOT necesitar desplazamiento horizontal. Si no se puede cargar, SHALL avisarse con la opción de reintentarlo, sin decir que la inmersión no está disponible (RF-57, RNF-1, HU-57 CA-6, CA-7, CA-9, CA-11).

#### Scenario: Idioma del navegador
- **WHEN** un visitante con el navegador en catalán y después en español abre el enlace
- **THEN** la primera vez ve la página en inglés y la segunda en español

#### Scenario: Cambiar idioma
- **WHEN** un visitante en la vista previa elige el otro idioma
- **THEN** la página pasa a ese idioma, incluido el nombre del país

#### Scenario: En el móvil
- **WHEN** se abre la vista previa con 360 px de ancho
- **THEN** se ve sin desplazarse en horizontal

#### Scenario: Fallo de carga
- **WHEN** la vista previa no se puede cargar porque falla el servidor
- **THEN** el visitante ve un aviso con «Reintentar» y no se le dice que la inmersión no está disponible

### Requirement: Mismo enlace con sesión
Quien abre el enlace con la sesión iniciada SHALL ver directamente la ficha, con las opciones que le correspondan. «Volver» desde una ficha a la que se ha llegado por un enlace compartido SHALL llevar al feed (HU-57 CA-8, HU-58 CA-7, CA-9).

#### Scenario: Con sesión iniciada
- **WHEN** un buceador con sesión abre el enlace de una inmersión pública de otro
- **THEN** ve directamente su ficha

#### Scenario: Volver desde la ficha
- **GIVEN** un buceador que ha llegado a la ficha desde un enlace compartido
- **WHEN** pulsa «Volver»
- **THEN** va al feed

### Requirement: Llegar a la ficha tras identificarse
Quien llega desde una vista previa y se identifica SHALL llegar directamente a la ficha de esa inmersión, tanto si inicia sesión como si se registra con email o con Google, aunque por el camino se equivoque en un formulario, pase del registro al inicio de sesión o cancele el acceso con Google. Si la inmersión es suya, SHALL llegar a su ficha con sus opciones (RF-2, RF-46, HU-58 CA-1 a CA-4, CA-7, CA-11).

#### Scenario: Tras iniciar sesión
- **GIVEN** un visitante con cuenta en la vista previa
- **WHEN** pulsa «Iniciar sesión» e inicia sesión con email
- **THEN** llega a la ficha de esa inmersión

#### Scenario: Tras registrarse con errores por el camino
- **GIVEN** un visitante sin cuenta en la vista previa
- **WHEN** pulsa «Crear cuenta», se equivoca en un campo, lo corrige y completa el registro
- **THEN** llega a la ficha

#### Scenario: Con Google tras cancelar
- **GIVEN** un visitante en la vista previa que empieza a entrar con Google
- **WHEN** lo cancela, vuelve a ScubaLog y después entra con Google
- **THEN** llega a la ficha

#### Scenario: Es el autor
- **GIVEN** el autor de la inmersión sin sesión
- **WHEN** abre su enlace e inicia sesión
- **THEN** llega a su propia ficha, con sus opciones

### Requirement: Abandonar o perder la inmersión por el camino
Si el visitante cierra sin identificarse, la siguiente vez que entre normalmente en la aplicación SHALL ver el feed. Si la inmersión deja de estar disponible mientras se registra, su cuenta SHALL crearse igualmente y SHALL ver que la inmersión no está disponible (RF-47, HU-58 CA-5, CA-6).

#### Scenario: Abandona
- **GIVEN** un visitante que abrió una vista previa y cerró sin identificarse
- **WHEN** otro día entra en la aplicación desde su dirección principal e inicia sesión
- **THEN** ve el feed, no aquella ficha

#### Scenario: Deja de estar disponible
- **GIVEN** una inmersión que su autor pasa a privada mientras un visitante se registra desde su vista previa
- **WHEN** termina el registro
- **THEN** su cuenta se crea y ve que la inmersión no está disponible

### Requirement: Inmersión no disponible
Si al abrir el enlace la inmersión es privada, se ha eliminado o su autor se ha dado de baja, quien lo abre, con o sin sesión, SHALL ver el mismo aviso de «inmersión no disponible», sin título, foto ni país y sin indicar la causa, exactamente igual que con el enlace a una inmersión que nunca existió. La primera foto MUST dejar de poder obtenerse sin sesión (RF-9, RF-47, HU-59 CA-1, CA-2, CA-4 a CA-8).

#### Scenario: Privada, eliminada o de un autor dado de baja
- **GIVEN** tres enlaces: de una inmersión pasada a privada, de una eliminada y de una cuyo autor se ha dado de baja
- **WHEN** un visitante abre cada uno
- **THEN** ve en los tres «Inmersión no disponible», sin título, foto ni país, igual que con el enlace a una inmersión que nunca existió

#### Scenario: Con y sin sesión
- **WHEN** un visitante y un buceador abren el enlace de una inmersión que ha pasado a privada
- **THEN** ambos ven el aviso

#### Scenario: La foto tampoco
- **GIVEN** una inmersión que deja de estar disponible
- **WHEN** alguien pide sin sesión su primera foto o la imagen de su vista previa
- **THEN** obtiene la misma respuesta que para una foto que no existe

### Requirement: Después del aviso
Ante el aviso, quien no tiene sesión SHALL poder registrarse o iniciar sesión, y quien la tiene SHALL poder ir al feed. Si alguien sin sesión inicia sesión desde el aviso y puede ver la inmersión, por ejemplo porque es su autor, SHALL llegar a la ficha. Si no, SHALL seguir viendo el aviso. El autor con sesión SHALL ver siempre la ficha de sus inmersiones, también privadas. Si la inmersión vuelve a ser pública, el enlace antiguo SHALL volver a funcionar (RF-42, HU-59 CA-9 a CA-12).

#### Scenario: Qué hacer después
- **WHEN** un visitante y un buceador ven el aviso
- **THEN** el visitante tiene «Crear cuenta» e «Iniciar sesión», y el buceador un enlace al feed

#### Scenario: Iniciar sesión desde el aviso siendo el autor
- **GIVEN** el autor sin sesión ante el aviso de su inmersión privada
- **WHEN** inicia sesión desde el aviso
- **THEN** llega a la ficha de su inmersión

#### Scenario: Iniciar sesión desde el aviso sin poder verla
- **GIVEN** otra persona sin sesión ante el mismo aviso
- **WHEN** inicia sesión
- **THEN** sigue viendo «inmersión no disponible»

#### Scenario: Vuelve a estar disponible
- **GIVEN** el enlace de una inmersión que pasó a privada
- **WHEN** su autor la vuelve a hacer pública y alguien abre el enlace antiguo
- **THEN** vuelve a funcionar
