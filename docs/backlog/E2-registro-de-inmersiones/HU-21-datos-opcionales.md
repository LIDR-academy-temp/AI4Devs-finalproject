# HU-21 — Datos opcionales

> Como **buceador**, quiero añadir la hora, el centro de buceo, el compañero y notas para recordar mejor la inmersión.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-12

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Añadirlos — RF-12
- **Given** un buceador registrando una inmersión
- **When** indica hora, centro de buceo, compañero o notas
- **Then** se guardan con la inmersión

### CA-2 · Dejarlos vacíos — RF-12
- **Given** un buceador que no los rellena
- **When** guarda
- **Then** la inmersión se crea igualmente

### CA-3 · Ficha sin huecos — RF-27
- **Given** una inmersión con algunos opcionales vacíos
- **When** se abre la ficha
- **Then** solo se muestran los rellenados

### CA-4 · Borrarlos después — RF-19
- **Given** una inmersión con un dato opcional
- **When** el buceador lo vacía y guarda
- **Then** deja de mostrarse

### CA-5 · Texto libre — ✅ Aprobado
- **Given** un buceador indicando centro o compañero
- **When** escribe cualquier nombre, o varios compañeros
- **Then** se guarda tal cual, sin vincularlo a ningún usuario ni centro

### CA-6 · Visibles si es pública — ✅ Aprobado
- **Given** una inmersión pública con hora, centro, compañero y notas
- **When** otro buceador abre su ficha
- **Then** los ve

### CA-7 · Longitud máxima — ✅ Aprobado
- **Given** un buceador escribiendo
- **When** supera 100 caracteres en centro o compañero, o 2.000 en notas
- **Then** se le avisa del máximo y no se recorta sin que lo sepa

### CA-8 · Notas como se escriben — ✅ Aprobado
- **Given** unas notas con varios párrafos, enlaces o símbolos
- **When** se abre la ficha
- **Then** se ven como texto, respetando los saltos de línea

### CA-9 · Sin traducción — RF-58
- **Given** un buceador con la aplicación en otro idioma
- **When** lee las notas de una inmersión
- **Then** las ve tal como se escribieron
