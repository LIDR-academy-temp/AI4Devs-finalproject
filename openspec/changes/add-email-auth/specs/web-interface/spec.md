# Spec Delta

## MODIFIED Requirements

### Requirement: Adaptación a la pantalla
Las pantallas SHALL poder usarse sin desplazamiento horizontal ni contenido cortado a partir de 360 px de ancho, y en particular a 360, 768 y 1280 px (RNF-1, RNF-2).

#### Scenario: Anchos de referencia
- **WHEN** se abren la página de inicio, el inicio de sesión, el registro y la información sobre los datos a 360, 768 y 1280 px de ancho, en cualquiera de los dos idiomas
- **THEN** no hay desplazamiento horizontal y todo el contenido se ve completo

### Requirement: Accesibilidad
Las pantallas MUST cumplir el nivel WCAG 2.1 AA (RNF-10), y el proyecto SHALL comprobar automáticamente lo que de ese nivel se puede verificar así.

#### Scenario: Comprobación automática
- **WHEN** se analizan en cada idioma la página de inicio, el inicio de sesión, el registro, con y sin errores de validación mostrados, y la información sobre los datos
- **THEN** no se detecta ningún incumplimiento de nivel A ni AA

#### Scenario: Incumplimiento
- **WHEN** una pantalla analizada tiene un incumplimiento detectable
- **THEN** las pruebas fallan e indican cuál es

### Requirement: Navegadores admitidos
La interfaz SHALL funcionar en las dos últimas versiones de Chrome, Safari, Firefox y Edge, en móvil y en escritorio (RNF-11).

#### Scenario: Motores de navegador
- **WHEN** se ejecutan las pruebas de la página de inicio y del registro, el inicio y el cierre de sesión en los motores de esos navegadores, con tamaño de móvil y de escritorio
- **THEN** todas pasan
