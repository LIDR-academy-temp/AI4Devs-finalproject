# RGM-16 · D2 · Refresco diario y estrellas ganadas

**Identificador:** `RGM-16`
**Épica:** RGM-1
**Traza:** prompt maestro §28, §39, §55 (refresh periódico automático, snapshots), adelantado por [ADR-0014](../adr/0014-descubrimiento-adelantado-sin-oauth.md)
**Prioridad:** should-have · **Entrega:** final · **Spec:** [`specs/discovery`](../specs/discovery/spec.md), requisitos «Refresco diario», «Estrellas ganadas», «Mis estrellas al día» y «El cupo de GitHub»

## Historia

> Como persona con una biblioteca de cientos de repositorios, quiero que cada día se actualicen solos sus datos y sus estrellas, y ver cuántas ganó cada uno, para saber qué sigue vivo y qué está creciendo sin abrir GitHub.

## Criterios de aceptación

**CA-1 · Refresco automático**
DADO un repositorio cuya metadata tiene más de un día
CUANDO pasa el refresco diario
ENTONCES sus estrellas, forks, issues y última actividad son los de GitHub de ese día, sin que nadie lo pida.

**CA-2 · Estrellas ganadas**
DADO un repositorio con al menos dos días de datos
CUANDO lo veo en la biblioteca o en el detalle
ENTONCES veo «+N estrellas en 7 días» (o en el periodo que haya), calculado con los datos guardados.

**CA-3 · Mis estrellas al día**
DADA una conexión con GitHub
CUANDO pasa el refresco diario
ENTONCES las estrellas nuevas entran en mi biblioteca como en RGM-15.

**CA-4 · Cupo de GitHub**
DADO el límite de peticiones del token del servidor
CUANDO el refresco tiene más trabajo que cupo
ENTONCES se reparte en los días siguientes sin errores visibles y sin bloquear lo que pide la persona.

## Fuera de alcance

- Detección de renombrados y borrados (§73): un repositorio que GitHub ya no encuentra conserva sus últimos datos y se vuelve a intentar al día siguiente. Un renombrado sí se sigue, porque se identifica por el id de GitHub.
- Volver a analizar con IA lo que cambió: el refresco corre solo cada día y no gasta IA; lo decide la persona («Reanalizar») o la caducidad del análisis.
- Histórico anterior a la primera instantánea: GitHub no lo da.
