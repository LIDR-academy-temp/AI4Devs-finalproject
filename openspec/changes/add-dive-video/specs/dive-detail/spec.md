# Spec Delta

## ADDED Requirements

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
