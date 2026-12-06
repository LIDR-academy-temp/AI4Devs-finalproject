# RF-07. Quiero añadir o quitar fotos de un spot a mano

- **Capacidad:** [Spots](../specs/spec-spots.md)
- **Prioridad:** Must
- **Estado:** Hecho

**Historia**

- **Como** persona que reúne un lugar o un evento en un spot, **quiero** añadir o quitar fotos a mano, **para** completar su historia aunque parte ocurriera fuera del radio.

**Criterios de aceptación**

- Selector de la galería
- sirven fotos sin ubicación, de otros sitios o de otras personas
- conservan su ubicación real
- el GPS no las vuelve a mover
- quitar una foto con su botón (en la miniatura o en el visor) o varias en selección múltiple (mantener pulsada), sin borrarlas nunca del móvil

**Escenarios**

1. **Añadir de la galería.** CUANDO se añaden fotos desde el selector de la galería ENTONCES sirven aunque no tengan ubicación, se hicieran en otro sitio o sean de otra persona, y conservan su ubicación real. — *Comprobación:* en el móvil.
2. **El GPS ya no decide.** CUANDO se crea, se mueve o se borra otro spot ENTONCES las fotos añadidas a mano no se mueven. — *Comprobación:* en el móvil (`asignado_a_mano`).
3. **Quitar.** CUANDO se quita una foto (con su botón, en la miniatura o en el visor) o varias (manteniendo pulsada una) ENTONCES salen del spot y un aviso dice que no se borran del móvil. — *Comprobación:* en el móvil.

## Tickets

- Ninguno en esta copia.
