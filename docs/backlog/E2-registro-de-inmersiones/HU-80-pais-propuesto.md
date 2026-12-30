# HU-80 — País propuesto y elegible

> Como **buceador**, quiero que se me proponga el país del lugar y poder elegirlo o corregirlo para que la inmersión quede en el país correcto aunque el mapa no lo sepa.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-64

**Origen:** historia del MVP que sustituye a [HU-18](./HU-18-pais-automatico.md) hasta la fase 2. Incluye lo que pedía FA-44 (corregir el país). Criterios propuestos al dividir el MVP en dos fases.

## Criterios de aceptación

### CA-1 · Punto en tierra — RF-64
- **Given** un buceador que marca un punto en Cadaqués
- **When** todavía no ha guardado
- **Then** se le propone España

### CA-2 · Lugar buscado — RF-64
- **Given** un buceador que busca «Islas Medas»
- **When** elige el resultado
- **Then** se le propone el país de ese lugar

### CA-3 · Sin propuesta — RF-64
- **Given** un punto mar adentro para el que el servicio de mapas no da país
- **When** el buceador lo marca
- **Then** no se propone ninguno y se le pide que lo elija de la lista

### CA-4 · Corregir — RF-64
- **Given** un país propuesto
- **When** el buceador elige otro de la lista
- **Then** se guarda el que ha elegido

### CA-5 · Obligatorio — RF-10, RF-11
- **Given** una inmersión sin país
- **When** el buceador intenta guardar
- **Then** no se guarda y se indica que falta el país

### CA-6 · Servicio no disponible — RF-64
- **Given** un fallo del servicio de mapas al proponer el país
- **When** el buceador marca el punto
- **Then** se le avisa y puede elegir el país de la lista sin perder lo escrito

### CA-7 · Lista y nombres — RF-64
- **Given** un buceador con la aplicación en español o en inglés
- **When** abre la lista de países o ve el país en la ficha
- **Then** aparecen los países y territorios de ISO 3166-1, también la Antártida, con su nombre en ese idioma y en orden alfabético

### CA-8 · Mover el punto — RF-64
- **Given** una inmersión con un país ya elegido
- **When** el buceador mueve el punto
- **Then** se le propone el país del nuevo punto, si lo hay; si no, se mantiene el que tenía
