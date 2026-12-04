# Documentación seleccionada de DaSpot

Aquí reúno los requisitos de DaSpot, las decisiones que he tomado durante el desarrollo y las comprobaciones que hago antes de cerrar un cambio. Puede empezar por el PRD, consultar las decisiones de arquitectura o revisar los tests.

## Cómo encaja como SDD

La documentación ya funciona como un SDD: el PRD fija el producto, los documentos funcionales concretan cada capacidad, los ADR explican las decisiones, cada historia expresa el valor para quien usa la app, cada ticket convierte ese valor en trabajo y los tests y reports dejan la evidencia.

He aplicado la nomenclatura propuesta: `docs/prd.md` queda como documento de producto y la carpeta funcional pasa a ser `docs/specs/`, con ficheros `spec-<funcion>.md`. Es más claro para un SDD y evita llamar PRD a documentos que ya son especificaciones funcionales. Los enlaces del índice, el README y las referencias internas apuntan ya a la nueva ubicación.

| Documento | Criterios de la entrega que respalda |
| --- | --- |
| [Índice de ADR](adr/README.md) | 32 decisiones sobre tecnología, arquitectura, datos y funciones |
| [Tests de DaSpot](tests.md) | Los 19 archivos de tests, ejemplos y cómo ejecutarlos |
| [Historias de usuario](historias/README.md) | 11 ficheros, uno por historia, con criterios y tickets relacionados |
| [Tickets de trabajo](tickets/README.md) | 15 ficheros, uno por ticket, con validación y relación con historias |
| [PRD general](prd.md) | Producto, alcance, arquitectura y modelo conceptual |
| [Índice de specs](specs/README.md) | Especificaciones funcionales por capacidad |
| [Global y galería](specs/spec-global-y-galeria.md) | Primera experiencia e historia RF-02 |
| [Spots](specs/spec-spots.md) | Creación, asignación manual e historias RF-03/RF-07 |
| [Sígueme](specs/spec-sigueme.md) | Seguimiento e historia RF-18 |
| [Rutas](specs/spec-rutas.md) | Ocho tipos de recorrido y diferencias respecto a un spot |
| [En marcha](specs/spec-en-marcha.md) | Incorporación de fotos de la cámara del móvil por su hora |
| [Cambio a DaSpot](adr/0017-renombrar-a-daspot.md) | Alcance general: lugares y eventos de cualquier tipo |
| [Mini web](specs/spec-mini-web.md) | Backend pendiente y ticket de publicación |
| [Migraciones SQLite](adr/0020-migraciones-sqlite.md) | Persistencia y evolución del esquema |
| [Capas y deuda técnica](adr/0152-capas-reales-y-puertos-implicitos-hasta-publicar.md) | Arquitectura real y decisiones pendientes |
| [Retirada de Traccar](adr/0155-sin-localizadores-gps-en-la-primera-version.md) | Cambio de alcance más reciente |
| [Compilar Android](compilar-android.md) | Instalación y despliegue local |
| [Antes de producción](antes-de-produccion.md) | Riesgos, seguridad y tickets pendientes |
| [Matriz de seguridad](matriz_seguridad.md) | Cumplimiento de las reglas en los últimos 15 commits |
| [Seguridad y privacidad](seguridad/README.md) | OWASP, prompts de revisión y estado por grupos |
| [Modelo de amenazas](seguridad/owasp/alcance-y-modelo-de-amenazas.md) | Activos, actores y superficies que reviso |
| [Reports de código y arquitectura](reports/README.md) | Tres revisiones independientes, síntesis y plantillas |
| [Prompts técnicos depurados](../prompts.md) | Contexto, objetivo, restricciones, entregables y validación |
| [Evidencias de prompts](evidencias-prompts.md) | Historial original y trazabilidad de las decisiones |

Las historias y los tickets conservan además un índice de compatibilidad en [historias-usuario.md](historias-usuario.md) y [tickets.md](tickets.md). Una historia puede reunir varios tickets; los tickets transversales se mantienen fuera de una historia única.

Los ADR conservan sus decisiones y estados. Cuando una decisión cambia, su cabecera enlaza la que la sustituye o amplía. Los documentos que no he incluido aquí se pueden consultar en el repositorio privado de DaSpot. Los extractos de prompts mantienen las palabras del historial.

## Límites de la fotografía documental

- He corregido la interpretación de DaSpot como producto centrado en pesca. El PRD general conservaba esa antigua propuesta de beta, pero ADR-0017, las categorías de RF-03 y los tipos de RF-16 describen un producto de lugares, eventos y rutas de uso general. La aclaración actual confirma ese alcance. El origen permanece sin modificar.

- El PRD aún incluye Traccar, mientras ADR-0155 decide retirarlo. La memoria distingue el alcance decidido de la implementación verificada.
- ADR-0152 define un refactor por etapas: no acredita puertos explícitos ya implementados.
- La guía de compilación contiene rutas del equipo original y menciones antiguas de plugins; debe leerse junto con las decisiones posteriores. Sus comandos no se han ejecutado en esta entrega.
- Las revisiones incluidas son históricas, no una auditoría nueva. He copiado los tres ciclos de código y arquitectura; los informes individuales de seguridad y las nueve revisiones adversariales no están incluidos completos.
- Tengo pendiente añadir una demo actualizada. Durante el desarrollo abrí dos PR y después pasé a integrar las ramas en local. El backend de mini webs y su contrato OpenAPI siguen pendientes.

No se han copiado todos los PRD funcionales, los 155 ADR, los informes de seguridad, los materiales de voz ni los recursos de promoción. Sí he incluido el backlog documental seleccionado en `historias/` y `tickets/`, además de `docs/reports/` con los informes de código y arquitectura, sus síntesis y sus plantillas. Las referencias a código describen la aplicación de origen: ese código no está en esta entrega.
