# Síntesis de la revisión de documentación

## Estado general

La estructura documental queda organizada como un SDD con esta cadena principal:

```text
PRD → spec/capacidad → RF/historia → tickets → tests y evidencias
                         ↘ ADR cuando hay una decisión técnica
```

La definición funcional canónica está dentro de cada RF. Los ficheros de `historias/` sirven como índices de navegación y los tickets conservan el detalle del trabajo.

## Cómo se revisó y reorganizó

La revisión partió de los ficheros de contexto del proyecto destino y de la documentación completa del proyecto origen. Se contrastaron el PRD, los ADR, las specs funcionales, las historias, los tickets, el backlog `To Do`, los problemas resueltos, los reports, la revisión adversarial y la documentación de seguridad.

También se revisaron las referencias que aparecen dentro del PRD. Esto permitió corregir la interpretación del producto: DaSpot no se documenta como una aplicación centrada en pesca, sino como una aplicación para reunir fotos y vídeos alrededor de lugares, eventos, spots y rutas.

El orden documental que se dejó es el siguiente:

1. El `PRD` fija el alcance del producto, los requisitos globales, la arquitectura común, la privacidad y las reglas que afectan a toda la aplicación.
2. Cada fichero de `specs/` representa una capacidad funcional. Una spec puede agrupar varios RF relacionados.
3. Cada `RF` expresa el valor funcional y contiene la historia de usuario, los criterios de aceptación y los escenarios. El RF es el propietario funcional, no el fichero de historia.
4. Cada ticket de `tickets/` concreta trabajo verificable, validación y evidencia. Puede estar ligado a un RF o ser transversal.
5. Los `ADR` explican por qué se tomó una decisión, qué decisión sustituye y cuál sigue vigente.
6. Los tests y reports aportan la evidencia de que los criterios se pueden comprobar.
7. `to-do/` contiene ideas o cambios futuros todavía no incorporados al circuito normal.

La reorganización evitó mantener una capa de historias duplicada. El contenido completo de cada historia se integró debajo del RF correspondiente dentro de la spec. Los ficheros de `historias/` se conservaron como punteros de navegación para no romper referencias existentes, pero ya no son la fuente de verdad.

Los tickets recibieron un bloque de trazabilidad canónica con `Spec` y `RF`. Las relaciones con HU se mantienen como compatibilidad o contexto; para entender el diseño, primero se debe seguir la relación `ticket → spec/RF`.

## Correcciones aplicadas

- RF-19 y Traccar quedan marcados como retirados para la primera versión en origen y destino, con referencia a ADR-0155.
- `spec-localizadores.md` queda identificado como especificación histórica.
- Los 32 tickets de origen y los 15 del destino incluyen trazabilidad hacia su spec y RF cuando existe una relación directa.
- Los tickets transversales se identifican en los índices de specs.
- Las entradas ya integradas del `To Do` —T2, T11, T15, T23 y T34— se han reducido a punteros históricos, sin repetir su definición funcional.
- Se ha actualizado el ciclo de vida del `To Do` en `CLAUDE.md`, la guía OpenSpec y `docs/to-do/README.md`.
- Se han corregido los enlaces antiguos de tutorial, SpotCam y rutas.
- Los README principales explican que la historia vive dentro del RF y que `historias/` sirve para navegar.
- El destino deja explícito qué tickets apuntan a specs que no forman parte de esta copia parcial.

## Papel de cada carpeta

| Ubicación | Uso documental | Qué no debe hacerse |
| --- | --- | --- |
| `docs/prd.md` | Alcance de producto y reglas comunes | No duplicar aquí los escenarios completos de cada capacidad |
| `docs/specs/` | Fuente de verdad del comportamiento funcional actual | No crear otra historia paralela fuera del RF |
| `docs/historias/` | Índice y navegación hacia historias integradas en RF | No añadir aquí criterios duplicados |
| `docs/tickets/` | Trabajo concreto, validación y evidencia | No usarlo para redefinir el comportamiento funcional |
| `docs/adr/` | Decisiones técnicas, de arquitectura y de alcance | No asumir que todos los ADR siguen vigentes; revisar sustituciones |
| `docs/to-do/` | Ideas y cambios futuros aún no aceptados | No tratarlo como especificación implementada |
| `docs/problemas-resueltos/`, `reports/`, `seguridad/` y `revision-adversarial/` | Evidencias, hallazgos y controles | No convertir cada informe en una nueva spec o RF |

## Reglas para otros modelos

- Antes de crear documentación nueva, buscar primero el RF y la spec propietaria de la capacidad.
- Si la capacidad ya tiene RF, actualizar ese RF y crear los tickets necesarios; no crear otra HU equivalente.
- Si el cambio afecta a una decisión técnica, actualizar o crear un ADR y enlazarlo desde la spec.
- Si el cambio es de calidad, infraestructura, release, seguridad o legal y afecta a varias capacidades, tratarlo como ticket transversal.
- No inferir que una spec ausente en el destino está cancelada: el destino es una copia parcial para evaluación.
- No interpretar un fichero de `historias/` como una definición independiente: su contenido canónico está en la sección del RF enlazado.
- No tomar una idea de `to-do/` como compromiso de producto hasta que tenga destino, spec/RF o decisión explícita.
- Cuando existan discrepancias, comprobar primero si un ADR posterior sustituye al anterior y actualizar el PRD o la spec para que no quede una contradicción abierta.
- Mantener una única definición funcional y enlazarla desde los demás documentos.

## Comprobaciones

- Origen: 13 specs, 22 RF únicos y 32 tickets con trazabilidad.
- Destino: 6 specs y 15 tickets con trazabilidad.
- No quedan enlaces rotos en specs, historias ni tickets.
- No se ha tocado código ni tests.

## Revisión independiente

La revisión independiente confirmó que la cadena de trazabilidad es clara. También señaló estos riesgos, que no son defectos estructurales confirmados:

- Tener 22 RF únicos no garantiza que no existan solapamientos semánticos entre requisitos.
- La relación ticket → spec/RF no demuestra por sí sola que cada RF tenga cobertura verificable en tests.
- PRD, specs, tickets y ADR pueden evolucionar a ritmos distintos; hay que mantener clara la fuente de verdad cuando discrepen.
- En la copia parcial debe distinguirse siempre entre contenido no incluido y contenido cancelado.
- Los punteros históricos del `To Do` y los ADR sustituidos pueden quedarse desactualizados con el tiempo.

## Conclusión

La base documental es sólida y evita la duplicación principal. Los siguientes trabajos son de mantenimiento y control de calidad: revisar solapamientos entre RF, completar la trazabilidad hacia tests y mantener sincronizados los estados de PRD, specs, ADR, tickets y backlog.
