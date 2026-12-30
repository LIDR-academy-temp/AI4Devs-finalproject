# Spec Delta

## MODIFIED Requirements

### Requirement: Interfaz en español e inglés
La interfaz web SHALL mostrar todos sus textos en español o en inglés: avisos, errores, confirmaciones, administración, títulos de pestaña y etiquetas accesibles. El idioma SHALL ser el de la cuenta con sesión, si no el guardado en el navegador, si no el del navegador, y si no inglés. La página SHALL declarar su idioma. Los mapas y la búsqueda de lugares SHALL usarlo cuando el servicio de mapas lo ofrezca (RF-55 a RF-57, RNF-12, HU-68).

#### Scenario: Preferencia en español
- **GIVEN** un navegador con la preferencia de idioma guardada en español
- **WHEN** se abre la página de inicio sin sesión
- **THEN** sus textos y su título están en español y la página declara ese idioma

#### Scenario: Sin preferencia
- **GIVEN** un navegador sin preferencia guardada y sin idioma declarado
- **WHEN** se abre la página de inicio
- **THEN** se muestra en inglés

#### Scenario: Preferencia no admitida
- **GIVEN** un navegador con una preferencia de idioma guardada distinta de español e inglés
- **WHEN** se abre la página de inicio
- **THEN** se elige el idioma como si no hubiera preferencia guardada, sin errores

#### Scenario: Dirección que no existe
- **GIVEN** un navegador con una preferencia de idioma admitida
- **WHEN** se abre una dirección que no existe
- **THEN** el aviso y el título están en ese idioma y se ofrece volver al inicio

#### Scenario: Error inesperado
- **GIVEN** un navegador con una preferencia de idioma admitida
- **WHEN** una pantalla falla de forma inesperada
- **THEN** el aviso está en ese idioma y se puede reintentar

#### Scenario: Avisos, confirmaciones y administración
- **WHEN** un administrador con la interfaz en inglés ve un error de validación, la confirmación de bloquear y el listado de usuarios
- **THEN** todos los textos, incluidos los títulos de la pestaña y las etiquetas que lee un lector de pantalla, están en inglés

#### Scenario: Países, fechas, cifras y gas
- **WHEN** un buceador con la interfaz en inglés abre una ficha en Alemania del 3 de mayo de 2026, a 18,5 m, con aire
- **THEN** ve «Germany», «May 3, 2026», «18.5 m» y «Air», y con Nitrox ve «Nitrox» en los dos idiomas

#### Scenario: Mismas unidades
- **WHEN** un buceador cambia de idioma
- **THEN** las profundidades siguen en metros y las duraciones en minutos

#### Scenario: Mapas
- **WHEN** un buceador con la interfaz en español abre un mapa y busca un lugar
- **THEN** los controles aparecen en español, y los nombres del mapa y los resultados también cuando el servicio de mapas los tiene en español; si no, con su nombre local

#### Scenario: Correo en inglés
- **WHEN** un buceador con la interfaz en español pide recuperar su contraseña
- **THEN** el correo que recibe está en inglés

#### Scenario: Imágenes sin texto en un idioma
- **WHEN** se muestra una imagen propia de ScubaLog, como la genérica de la vista previa
- **THEN** no lleva más texto que el nombre ScubaLog

#### Scenario: Cabe en la pantalla
- **WHEN** se recorren las pantallas a 360 px de ancho en los dos idiomas
- **THEN** ningún texto queda cortado ni obliga a desplazarse en horizontal
