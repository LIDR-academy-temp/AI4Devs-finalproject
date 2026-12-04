# Spec Delta

## Purpose

Define la ficha completa de una inmersión: todos sus datos, el país y su punto en un mapa, sus fotos y su vídeo, con una dirección propia y una vuelta natural al sitio desde el que se abrió.

## ADDED Requirements

### Requirement: Abrir la ficha
Al pulsar una inmersión en el listado o el punto de una inmersión en el mapa, SHALL abrirse su ficha (RF-26, HU-33 CA-1, CA-2).

#### Scenario: Desde el listado
- **WHEN** un buceador pulsa una inmersión en su listado
- **THEN** se abre su ficha

#### Scenario: Desde el mapa
- **WHEN** un buceador pulsa el punto de una inmersión en su mapa y elige verla
- **THEN** se abre su ficha

### Requirement: Contenido de la ficha
La ficha SHALL mostrar el título, la fecha, la duración, la profundidad máxima, el gas con sus porcentajes indicados, la visibilidad, el país, los opcionales rellenados y el punto en un mapa, sin apartados vacíos. Al autor SHALL ofrecerle editar y eliminar (RF-27, HU-33 CA-3 a CA-5, CA-7).

#### Scenario: Todos los datos
- **GIVEN** una inmersión con todos los datos rellenados
- **WHEN** su autor abre la ficha
- **THEN** ve el título, la fecha, la hora, la duración, la profundidad, el gas con sus porcentajes, la visibilidad, el país, el centro, el compañero, las notas y el punto en un mapa

#### Scenario: Sin huecos
- **GIVEN** una inmersión sin datos opcionales, sin fotos y sin vídeo
- **WHEN** se abre la ficha
- **THEN** no aparecen apartados vacíos, imágenes de relleno ni reproductor

#### Scenario: Mapa del punto no disponible
- **WHEN** el mapa del punto no carga
- **THEN** se ve un aviso en su lugar y el resto de la ficha se ve con normalidad

#### Scenario: Acciones del autor
- **WHEN** un buceador está en la ficha de una inmersión suya
- **THEN** desde ahí puede editarla o eliminarla

### Requirement: Formato según el idioma
Las fechas, las horas y las cifras de la ficha y del listado SHALL tener el formato propio del idioma de la interfaz (HU-33 CA-6).

#### Scenario: Español e inglés
- **GIVEN** una inmersión del 3 de mayo de 2026 con 18,5 metros de profundidad
- **WHEN** se ve la ficha en español y después en inglés
- **THEN** en español se lee «3 de mayo de 2026» y «18,5 m», y en inglés «May 3, 2026» y «18.5 m»

### Requirement: Dirección propia y vuelta al origen
Cada ficha SHALL tener una dirección propia: al recargar la página o volver a ella con la sesión iniciada se SHALL llegar a la misma ficha. «Volver» SHALL llevar al listado o al mapa según desde dónde se abrió, y al listado si se llegó directamente. Una inmersión que ya no existe SHALL indicarse como tal (HU-33 CA-8 a CA-10).

#### Scenario: Recargar
- **WHEN** un buceador recarga la página de una ficha
- **THEN** sigue en la misma ficha

#### Scenario: Volver al origen
- **GIVEN** una ficha abierta desde el mapa
- **WHEN** el buceador elige volver
- **THEN** regresa al mapa

#### Scenario: Llegada directa
- **GIVEN** un buceador que abre la dirección de una ficha guardada en sus marcadores
- **WHEN** elige volver
- **THEN** llega a su listado

#### Scenario: Ya no existe
- **GIVEN** una inmersión eliminada que todavía aparece en el listado de otra pestaña
- **WHEN** el buceador intenta abrirla
- **THEN** ve que ya no existe, con un acceso a su listado

### Requirement: Fotos en la ficha
La ficha SHALL mostrar las fotos en el orden en que se añadieron. Al pulsar una, SHALL verse ampliada, completa y sin deformar, con la opción de cerrarla y de pasar a la siguiente o a la anterior deslizando, con los controles o con el teclado. Una foto que no carga SHALL sustituirse por un aviso. Los datos SHALL poder leerse mientras las fotos cargan (RF-27, HU-34).

#### Scenario: Ampliar y cerrar
- **WHEN** un buceador pulsa una foto de la ficha
- **THEN** la ve ampliada y completa, sin deformar, y puede cerrarla para volver a la ficha

#### Scenario: Pasar de una a otra
- **GIVEN** una foto ampliada de una inmersión con tres
- **WHEN** el buceador desliza, pulsa los controles o usa las flechas del teclado
- **THEN** pasa a la siguiente o a la anterior

#### Scenario: Foto que no carga
- **GIVEN** una foto que no se puede mostrar
- **WHEN** se abre la ficha
- **THEN** en su lugar hay un aviso y el resto se ve con normalidad

#### Scenario: Conexión lenta
- **GIVEN** un buceador con mala conexión
- **WHEN** abre una ficha con fotos
- **THEN** puede leer los datos mientras las fotos se cargan, sin que la página salte al aparecer

### Requirement: Vídeo en la ficha
El reproductor de la ficha SHALL ajustarse al ancho de la pantalla, también a 360 px, permitir la pantalla completa y dejar de sonar al salir de la ficha (RF-27, HU-35 CA-4 a CA-6).

#### Scenario: En el móvil
- **WHEN** se ve el vídeo en una pantalla de 360 px de ancho
- **THEN** se ajusta al ancho sin desplazamiento horizontal

#### Scenario: Pantalla completa
- **WHEN** el buceador pide la pantalla completa con un vídeo reproduciéndose
- **THEN** lo ve a pantalla completa

#### Scenario: Salir de la ficha
- **GIVEN** un vídeo reproduciéndose
- **WHEN** el buceador sale de la ficha a otra pantalla de la aplicación
- **THEN** el vídeo deja de sonar
