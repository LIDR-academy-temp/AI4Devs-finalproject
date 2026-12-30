# HU-60 — Acceso a la administración

> Como **administrador**, quiero que solo mi rol acceda a la administración para que nadie más modere ni gestione usuarios.

**Épica:** [E7 — Administración](./README.md) · **PRD:** RF-48, RF-62

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · El administrador accede — RF-48
- **Given** un administrador con sesión
- **When** usa la aplicación
- **Then** tiene a su disposición las funciones de administración

### CA-2 · Un buceador no — RF-48
- **Given** un buceador sin rol de administrador
- **When** usa la aplicación
- **Then** no ve ninguna función de administración

### CA-3 · Dirección directa — ✅ Aprobado
- **Given** un buceador que abre directamente la dirección de una pantalla de administración
- **When** se carga
- **Then** ve «página no encontrada», sin ningún dato de administración

### CA-4 · Visitante — RF-7
- **Given** una persona sin sesión
- **When** intenta abrir una pantalla de administración
- **Then** se le pide iniciar sesión

### CA-5 · Acciones protegidas — RF-48
- **Given** una persona que no es administrador
- **When** intenta ocultar, eliminar, bloquear o desbloquear por cualquier vía
- **Then** la acción no se realiza

### CA-6 · El rol no se gestiona aquí — RF-62
- **Given** un administrador en la aplicación
- **When** busca dar o quitar el rol
- **Then** no puede; lo asigna el equipo fuera de la aplicación

### CA-7 · Registro nuevo — RF-62
- **Given** una persona que se registra
- **When** completa el registro
- **Then** su cuenta es de buceador

### CA-8 · Se le retira el rol — ✅ Aprobado
- **Given** un administrador con sesión al que el equipo retira el rol
- **When** hace su siguiente acción de administración
- **Then** no se realiza y deja de ver las funciones de administración

### CA-9 · También es buceador — RF-48
- **Given** un administrador
- **When** usa la aplicación
- **Then** puede registrar inmersiones, dar «me gusta» y guardar favoritas
