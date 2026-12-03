# HU-42 — Buscar usuarios

> Como **buceador**, quiero buscar usuarios por una parte de su nombre de usuario o nombre visible para encontrar a alguien.

**Épica:** [E4 — Descubrir inmersiones](./README.md) · **PRD:** RF-34

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Por nombre de usuario — RF-34
- **Given** un usuario cuyo nombre de usuario es «marcbucea»
- **When** se busca «marc»
- **Then** aparece

### CA-2 · Por nombre visible — RF-34
- **Given** un usuario con el nombre visible «Marc García»
- **When** se busca «garc»
- **Then** aparece

### CA-3 · Los dos nombres — RF-34
- **Given** una búsqueda con resultados
- **When** se muestran
- **Then** cada uno enseña su nombre de usuario y su nombre visible

### CA-4 · Mayúsculas y acentos — ✅ Aprobado
- **Given** un usuario con el nombre visible «Martí»
- **When** se busca «marti»
- **Then** aparece

### CA-5 · Texto mínimo — ✅ Aprobado
- **Given** un buceador que no ha escrito nada o solo un carácter
- **When** mira los resultados
- **Then** no se listan usuarios y se le pide al menos 2 caracteres

### CA-6 · Sin resultados — ✅ Aprobado
- **Given** un texto que no coincide con nadie
- **When** se busca
- **Then** se avisa de que no hay resultados

### CA-7 · Uno mismo — ✅ Aprobado
- **Given** un texto que coincide con el propio buceador
- **When** busca
- **Then** no aparece en los resultados

### CA-8 · Usuario bloqueado — RF-34, RF-54
- **Given** un usuario bloqueado
- **When** alguien lo busca
- **Then** no aparece

### CA-9 · Sin inmersiones públicas — RF-34
- **Given** un usuario que no tiene ninguna inmersión pública
- **When** alguien lo busca
- **Then** aparece igualmente

### CA-10 · Usuario dado de baja — RF-9
- **Given** un usuario que se ha dado de baja
- **When** alguien lo busca
- **Then** no aparece

### CA-11 · Sin datos privados — ✅ Aprobado
- **Given** los resultados de una búsqueda
- **When** se muestran
- **Then** no incluyen el email ni otros datos de la cuenta

### CA-12 · Muchos resultados — ✅ Aprobado
- **Given** un texto que coincide con muchos usuarios
- **When** se busca
- **Then** se van cargando y se puede llegar a todos

### CA-13 · Orden de los resultados — ✅ Aprobado
- **Given** una búsqueda con varios resultados
- **When** se muestran
- **Then** va primero quien tiene exactamente ese nombre de usuario y después el resto por orden alfabético del nombre visible
