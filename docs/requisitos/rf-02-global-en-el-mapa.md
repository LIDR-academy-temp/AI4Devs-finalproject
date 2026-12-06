# RF-02. Quiero ver todas mis fotos en el mapa el primer día

- **Capacidad:** [Global y galería](../specs/spec-global-y-galeria.md)
- **Prioridad:** Must
- **Estado:** Hecho (rendimiento sin medir en release)

**Historia**

- **Como** persona con fotos geolocalizadas, **quiero** verlas en el mapa al conceder acceso a la galería, **para** recuperar recuerdos sin mantener álbumes manuales.

**Criterios de aceptación**

- Global importa en segundo plano toda la galería con GPS y la enseña en el mapa al elegirlo
- progreso visible
- 10.000 fotos en ≤ 2 min en un móvil medio
- se reanuda si se cierra la app
- las fotos nuevas entran al volver a la app

**Escenarios**

1. **Primera importación.** CUANDO se da el permiso de las fotos ENTONCES Global importa en segundo plano la fecha y el GPS de todas las fotos y vídeos, sin copiarlos, con el progreso a la vista. — *Comprobación:* en el móvil.
2. **Se reanuda.** CUANDO la app se cierra a mitad de la importación ENTONCES, al volver, sigue desde el último lote guardado, sin empezar de cero. — *Comprobación:* en el móvil (`src/importar.ts` guarda dónde va tras cada lote).
3. **Fotos nuevas.** CUANDO se vuelve a DaSpot después de hacer fotos fuera de la app ENTONCES las nuevas entran en Global. — *Comprobación:* en el móvil.
4. **Global en el mapa.** CUANDO se elige Global ENTONCES el mapa enseña todas sus fotos con ubicación, agrupadas al alejar; sin elegirlo, no se ven. — *Comprobación:* en el móvil.
5. **Rapidez.** CUANDO la galería tiene 10.000 fotos ENTONCES la importación termina en 2 minutos o menos en un móvil medio, medida con una versión release. — *Sin medir.*

## Tickets

- [DOC-PERF-01](../tickets/doc-perf-01-medir-memoria-de-global-en-release.md): Medir memoria de Global en release · en curso
- [DOC-QA-01](../tickets/doc-qa-01-cerrar-diagnosticos-de-ubicacion-de-medios.md): Cerrar diagnósticos de ubicación de medios · en curso
