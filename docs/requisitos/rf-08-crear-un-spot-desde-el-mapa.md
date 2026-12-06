# RF-08. Quiero crear un spot desde el mapa

- **Capacidad:** [Spots](../specs/spec-spots.md)
- **Prioridad:** Must
- **Estado:** Hecho

**Historia**

- **Como** persona que está mirando el mapa, **quiero** crear un spot o una ruta en el punto elegido, incluso buscando una dirección, **para** empezar a organizar una actividad sin navegar por varias pantallas.

**Criterios de aceptación**

- Mantener pulsado un punto propone «Nuevo spot o ruta aquí», con «Crear spot» y «Crear ruta» lado a lado (ADR-0111)
- el formulario parte de ese punto (el de la salida, en una ruta) y, al guardar, se vuelve al mapa con el spot nuevo elegido, sin abrir la galería (como al crear con «Nuevo spot» o «Nueva ruta», ADR-0110)
- buscar una dirección mueve la chincheta y deja claro que la búsqueda sale al servicio de direcciones

**Escenarios**

1. **Mantener pulsado.** CUANDO se mantiene pulsado un punto del mapa ENTONCES sale «Nuevo spot o ruta aquí», con «Crear spot» y «Crear ruta» lado a lado. — *Comprobación:* en el móvil.
2. **El formulario.** CUANDO se elige uno de los dos ENTONCES el formulario parte de ese punto (en una ruta, el de la salida). — *Comprobación:* en el móvil.
3. **Al guardar.** CUANDO se guarda ENTONCES se vuelve al mapa con el spot o la ruta nuevos elegidos, sin abrir la galería. — *Comprobación:* en el móvil.

## Tickets

- [DOC-FE-02](../tickets/doc-fe-02-sincronizar-mapa-y-panel.md): Sincronizar mapa y panel · en curso
