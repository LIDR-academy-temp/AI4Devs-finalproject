# RF-15. Quiero que la subida no se pierda

- **Capacidad:** [Mini web](../specs/spec-mini-web.md)
- **Prioridad:** Should
- **Estado:** Pendiente

**Historia**

- **Como** persona que publica un spot, **quiero** que la subida siga si se corta la red, **para** no tener que empezarla de nuevo.

**Criterios de aceptación**

- Si se corta la red, se reanuda archivo a archivo
- en Android la app avisa de mantenerla abierta hasta terminar
- al reanudar, no se duplican archivos

**Escenarios**

1. **Se corta la red.** CUANDO se corta la red durante la subida ENTONCES, al volver, sigue archivo a archivo sin repetir lo ya subido. — *Pendiente.*
2. **Android.** CUANDO se sube en Android ENTONCES la app avisa de mantenerla abierta hasta terminar. — *Pendiente.*

## Tickets

- [DOC-BE-01](../tickets/doc-be-01-backend-de-mini-webs.md): Backend de mini webs · pendiente
