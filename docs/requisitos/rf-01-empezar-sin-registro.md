# RF-01. Quiero empezar sin registrarme

- **Capacidad:** [Global y galería](../specs/spec-global-y-galeria.md)
- **Prioridad:** Must
- **Estado:** Parcial: permiso de fotos

**Historia**

- **Como** persona que abre DaSpot por primera vez, **quiero** empezar sin crear una cuenta y entender qué permisos estoy concediendo, **para** ver el valor de la app sin una barrera inicial.

**Criterios de aceptación**

- Onboarding único: permiso de fotos, notificaciones y email
- sin contraseña ni login
- ID anónimo guardado en el móvil
- si se niega el acceso a fotos, la app explica que lo necesita para funcionar
- la petición del permiso de fotos explica para qué se necesita y no promete que nunca salga ningún dato del móvil: distingue la galería, Cerca, el mapa y la publicación (S25)
- funciona también si se rechaza el acceso a las fotos o se da solo en parte (acceso limitado)

**Escenarios**

1. **Sin registro.** CUANDO se abre DaSpot por primera vez ENTONCES, tras la bienvenida de 3 pantallas (RF-21, [spec-tutorial.md](https://github.com/palices/daspot/blob/develop/docs/specs/spec-tutorial.md)), pide el permiso de las fotos, explicado en lenguaje llano, y no pide cuenta, usuario ni contraseña. — *Comprobación:* en el móvil.
2. **Permiso negado.** CUANDO el usuario niega el acceso a las fotos ENTONCES la app explica para qué lo necesita. — *Comprobación:* en el móvil.
3. **Notificaciones y email.** CUANDO se da el permiso de las fotos ENTONCES pide el de las notificaciones y un email para los avisos, sin contraseña. — *Pendiente.*
4. **ID anónimo.** CUANDO se abre la app por primera vez ENTONCES genera un ID anónimo y lo guarda en el móvil. — *Pendiente.*

## Tickets

- Ninguno en esta copia.
