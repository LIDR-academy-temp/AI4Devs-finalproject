# web-interface Specification

## Purpose

Reglas comunes que cumple toda pantalla de ScubaLog: español e inglés, adaptación a móvil, tablet y escritorio, accesibilidad y navegadores admitidos.

## Requirements

### Requirement: Interfaz en español e inglés
La interfaz web SHALL mostrar todos sus textos en español o en inglés según la preferencia guardada en el navegador, y en inglés si no hay una preferencia válida. La página SHALL declarar el idioma en el que se muestra.

#### Scenario: Preferencia en español
- **GIVEN** un navegador con la preferencia de idioma en español
- **WHEN** se abre la página de inicio
- **THEN** sus textos y su título están en español y la página declara ese idioma

#### Scenario: Sin preferencia
- **GIVEN** un navegador sin preferencia de idioma guardada
- **WHEN** se abre la página de inicio
- **THEN** se muestra en inglés

#### Scenario: Preferencia no admitida
- **GIVEN** un navegador con una preferencia de idioma distinta de español e inglés
- **WHEN** se abre la página de inicio
- **THEN** se muestra en inglés, sin errores

#### Scenario: Dirección que no existe
- **GIVEN** un navegador con una preferencia de idioma admitida
- **WHEN** se abre una dirección que no existe
- **THEN** el aviso y el título están en ese idioma y se ofrece volver al inicio

#### Scenario: Error inesperado
- **GIVEN** un navegador con una preferencia de idioma admitida
- **WHEN** una pantalla falla de forma inesperada
- **THEN** el aviso está en ese idioma y se puede reintentar

### Requirement: Sin textos sin traducir
Las comprobaciones del proyecto MUST fallar cuando un texto de la interfaz no está disponible en los dos idiomas (RNF-12).

#### Scenario: Falta una traducción
- **WHEN** un texto existe en un idioma y no en el otro, o está vacío en alguno
- **THEN** las comprobaciones fallan y nombran el texto

#### Scenario: Texto que no está en ningún idioma
- **WHEN** una pantalla pide un texto que no existe en los ficheros de traducción
- **THEN** las comprobaciones fallan y nombran el texto

#### Scenario: Texto escrito directamente en la pantalla
- **WHEN** se escribe un texto visible directamente en una pantalla, fuera de los ficheros de traducción, ya sea como contenido, dentro de una condición o en un texto alternativo, de ayuda o accesible
- **THEN** las comprobaciones fallan e indican dónde está

### Requirement: Adaptación a la pantalla
Las pantallas SHALL poder usarse sin desplazamiento horizontal ni contenido cortado a partir de 360 px de ancho, y en particular a 360, 768 y 1280 px (RNF-1, RNF-2).

#### Scenario: Anchos de referencia
- **WHEN** se abre la página de inicio a 360, 768 y 1280 px de ancho, en cualquiera de los dos idiomas
- **THEN** no hay desplazamiento horizontal y todo el contenido se ve completo

### Requirement: Accesibilidad
Las pantallas MUST cumplir el nivel WCAG 2.1 AA (RNF-10), y el proyecto SHALL comprobar automáticamente lo que de ese nivel se puede verificar así.

#### Scenario: Comprobación automática
- **WHEN** se analiza la página de inicio en cada idioma
- **THEN** no se detecta ningún incumplimiento de nivel A ni AA

#### Scenario: Incumplimiento
- **WHEN** una pantalla analizada tiene un incumplimiento detectable
- **THEN** las pruebas fallan e indican cuál es

### Requirement: Navegadores admitidos
La interfaz SHALL funcionar en las dos últimas versiones de Chrome, Safari, Firefox y Edge, en móvil y en escritorio (RNF-11).

#### Scenario: Motores de navegador
- **WHEN** se ejecutan las pruebas de la página de inicio en los motores de esos navegadores, con tamaño de móvil y de escritorio
- **THEN** todas pasan
