# E2 — Registro de inmersiones

**Objetivo:** Que el buceador pueda crear, editar y eliminar inmersiones con sus datos, ubicación, imágenes y vídeo.

| Campo | Valor |
|---|---|
| Requisitos | RF-10 a RF-22, RF-64 |
| Jobs-to-be-done | JTBD-1, JTBD-3 |
| Historias | 18 |
| PRD | [`scubalog-mvp.md`](../../prd/scubalog-mvp.md) |

## Historias de usuario

| ID | Historia | PRD |
|---|---|---|
| [HU-13](./HU-13-crear-inmersion.md) | Como **buceador**, quiero crear una inmersión con sus datos obligatorios para guardarla en mi historial. | RF-10 |
| [HU-14](./HU-14-campos-obligatorios.md) | Como **buceador**, quiero que se me indique qué campo obligatorio falta para poder completar el registro. | RF-11 |
| [HU-15](./HU-15-validar-datos.md) | Como **buceador**, quiero que se me avise si la fecha, la duración o la profundidad no son válidas para no guardar datos erróneos. | RF-22 |
| [HU-16](./HU-16-marcar-punto.md) | Como **buceador**, quiero marcar un punto en el mapa para indicar dónde buceé. | RF-13 |
| [HU-17](./HU-17-buscar-lugar.md) | Como **buceador**, quiero buscar un lugar por su nombre para situar el punto sin recorrer todo el mapa. | RF-13 |
| [HU-18](./HU-18-pais-automatico.md) *(Fase 2)* | Como **buceador**, quiero que el país se asigne solo, también si buceé mar adentro, para no tener que indicarlo. | RF-14 |
| [HU-19](./HU-19-tipo-gas.md) | Como **buceador**, quiero elegir el tipo de gas (Aire, Nitrox o Trimix) para dejar constancia de con qué buceé. | RF-15 |
| [HU-20](./HU-20-porcentajes-mezcla.md) | Como **buceador**, quiero poder indicar los porcentajes de la mezcla en Nitrox o Trimix para registrarla con detalle cuando lo sé. | RF-15, RF-22 |
| [HU-21](./HU-21-datos-opcionales.md) | Como **buceador**, quiero añadir la hora, el centro de buceo, el compañero y notas para recordar mejor la inmersión. | RF-12 |
| [HU-22](./HU-22-adjuntar-fotos.md) | Como **buceador**, quiero adjuntar hasta 5 fotos tal como salen de mi móvil o cámara para ilustrar la inmersión sin convertirlas. | RF-16 |
| [HU-23](./HU-23-rechazo-foto.md) | Como **buceador**, quiero saber por qué se rechaza una foto para poder corregirlo. | RF-16 |
| [HU-24](./HU-24-enlace-video.md) *(Fase 2)* | Como **buceador**, quiero añadir un enlace de YouTube o Vimeo para incluir el vídeo de la inmersión. | RF-17 |
| [HU-25](./HU-25-visibilidad-nueva.md) | Como **buceador**, quiero elegir si una inmersión nueva es pública o privada, con pública por defecto, para controlar quién la ve. | RF-18 |
| [HU-26](./HU-26-editar-inmersion.md) | Como **buceador**, quiero editar los datos de mis inmersiones para corregir errores o completarlas. | RF-19 |
| [HU-27](./HU-27-cambiar-visibilidad.md) | Como **buceador**, quiero cambiar la visibilidad de una inmersión ya guardada para mostrarla u ocultarla cuando quiera. | RF-19 |
| [HU-28](./HU-28-eliminar-inmersion.md) | Como **buceador**, quiero eliminar una inmersión mía, con una confirmación previa, para quitarla sin borrarla por error. | RF-20 |
| [HU-29](./HU-29-solo-el-autor.md) | Como **buceador**, quiero que nadie más pueda editar ni eliminar mis inmersiones para que mi historial sea fiable. | RF-21 |
| [HU-80](./HU-80-pais-propuesto.md) | Como **buceador**, quiero que se me proponga el país del lugar y poder elegirlo o corregirlo para que la inmersión quede en el país correcto aunque el mapa no lo sepa. | RF-64 |

## Tareas de la épica

| ID | Tarea | Relacionada con |
|---|---|---|
| T-3 | Revisar el consentimiento de cookies de los servicios externos (vídeo, mapa y búsqueda de lugares) antes de publicar. | HU-16, HU-24 |

## Decisiones sobre los criterios

| ID | Pregunta | Decisión |
|---|---|---|
| Q-1 | ¿Hay un máximo de profundidad y duración? | **Sí:** 350 metros y 1.440 minutos (RF-22). |
| Q-2 | ¿Se pueden reordenar las fotos o elegir la de la vista previa? | **No.** Fuera de alcance MVP; la primera añadida es la de la vista previa (RF-16). |
| Q-3 | Si una foto no se puede subir, ¿se guarda la inmersión sin ella? | **Sí**, indicando cuál ha fallado (RF-16). |
| Q-4 | ¿Se ocultan a los demás los datos incrustados en las fotos? | **Sí** (RF-16). |
| Q-5 | Al volver de privada a pública, ¿se recuperan «me gusta», favoritas y enlaces? | **Sí** (RF-42). |
