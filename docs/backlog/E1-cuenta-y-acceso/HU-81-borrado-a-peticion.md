# HU-81 — Borrado de la cuenta a petición

> Como **buceador**, quiero pedir que se borren mi cuenta y mis datos escribiendo a la dirección de contacto para ejercer mi derecho al borrado mientras no exista la baja en la aplicación.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RF-65, RNF-9

**Origen:** historia del MVP que cubre el borrado hasta que llegue la baja desde la aplicación ([HU-12](./HU-12-darse-de-baja.md), fase 2). Criterios propuestos al dividir el MVP en dos fases.

## Criterios de aceptación

### CA-1 · Saber cómo pedirlo — RNF-9
- **Given** un visitante registrándose o un buceador con sesión
- **When** lee la información sobre sus datos
- **Then** encuentra la dirección de contacto a la que pedir el borrado

### CA-2 · Se borra todo — RF-65
- **Given** un buceador con inmersiones, imágenes y enlaces compartidos que ha pedido el borrado
- **When** el equipo borra su cuenta
- **Then** desaparecen la cuenta, sus sesiones, sus inmersiones, sus imágenes y sus enlaces dejan de funcionar

### CA-3 · Todo o nada — RF-65
- **Given** un fallo durante el borrado
- **When** el equipo lo ejecuta
- **Then** la cuenta queda intacta y se puede volver a intentar

### CA-4 · Volver a registrarse — RF-65
- **Given** una cuenta borrada
- **When** la persona se registra otra vez con el mismo email o el mismo nombre de usuario
- **Then** puede hacerlo y obtiene una cuenta vacía
