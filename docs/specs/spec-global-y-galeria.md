# Global y la galería

- **Capacidad:** Global y galería
- **RF:** RF-02

Empezar sin registro, el permiso de las fotos y Global, el spot que reúne toda la galería.

Parte del [PRD](../prd.md), que manda (ADR-0119): si el código no cumple lo de aquí, se corrige el código; si se decide algo que lo contradice, primero se cambia aquí y después el código. Lo que vale para toda la app (privacidad, permisos, rendimiento, modelo de datos, arquitectura) está en el PRD.

- **Código:** `src/importar.ts`, `src/galeria.ts`, `src/componentes/ImportacionGaleria.tsx`, `src/componentes/PermisoGaleria.tsx`
- **Pruebas:** aún no hay.
- **ADR:** ninguno.

## Qué es

- ✓ Acceso a la galería explicado en lenguaje llano; si se niega, la app explica para qué lo necesita.
- Onboarding sin registro ni contraseña: permiso de notificaciones y un email para avisos; el email se confirma con un código la primera vez que se publica.
- ✓ **Global, un spot más:** importación de toda la galería en segundo plano (fecha y GPS de fotos y vídeos, sin copiarlos), incremental, reanudable y con progreso; sale el primero en las listas y no se edita ni se borra; en el mapa no se ve hasta elegirlo, y entonces enseña todas las fotos con ubicación, agrupadas al alejar.

## RF-01. Quiero empezar sin registrarme

- **Prioridad:** Must
- **Estado:** Parcial: permiso de fotos

**Criterios de aceptación**

- Onboarding único: permiso de fotos, notificaciones y email
- sin contraseña ni login
- ID anónimo guardado en el móvil
- si se niega el acceso a fotos, la app explica que lo necesita para funcionar

**Escenarios**

1. **Sin registro.** CUANDO se abre DaSpot por primera vez ENTONCES, tras la bienvenida de 3 pantallas (RF-21, [tutorial.md](https://github.com/palices/daspot/blob/develop/docs/prd/tutorial.md)), pide el permiso de las fotos, explicado en lenguaje llano, y no pide cuenta, usuario ni contraseña. — *Comprobación:* en el móvil.
2. **Permiso negado.** CUANDO el usuario niega el acceso a las fotos ENTONCES la app explica para qué lo necesita. — *Comprobación:* en el móvil.
3. **Notificaciones y email.** CUANDO se da el permiso de las fotos ENTONCES pide el de las notificaciones y un email para los avisos, sin contraseña. — *Pendiente.*
4. **ID anónimo.** CUANDO se abre la app por primera vez ENTONCES genera un ID anónimo y lo guarda en el móvil. — *Pendiente.*

## RF-02. Quiero ver todas mis fotos en el mapa el primer día

- **Prioridad:** Must
- **Estado:** Hecho (rendimiento sin medir en release)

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


## Historias y tickets relacionados

### RF-02

#### HU-01 — Ver Global en el mapa

**Como** persona con fotos geolocalizadas, **quiero** verlas en el mapa al conceder acceso a la galería, **para** recuperar recuerdos sin mantener álbumes manuales.

**Criterios de aceptación**

- La app indexa los medios sin duplicar los originales.
- Global pinta solo los medios con ubicación conocida.
- La importación se hace por lotes, se puede reanudar y no bloquea la interfaz.
- En release se mide la importación de 10.000 fotos.

**Estado:** construido; rendimiento pendiente de medir en release. **RF:** RF-02. **Fuente:** `docs/specs/spec-global-y-galeria.md`.

**Tickets relacionados**

- [DOC-PERF-01](../tickets/doc-perf-01-medir-memoria-de-global-en-release.md)
- [DOC-QA-01](../tickets/doc-qa-01-cerrar-diagnosticos-de-ubicacion-de-medios.md)
- [DOC-DB-01](../tickets/doc-db-01-migraciones-sqlite-recuperables.md)
