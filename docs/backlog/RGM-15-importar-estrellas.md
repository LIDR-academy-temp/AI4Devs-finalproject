# RGM-15 · D1 · Importar mis estrellas de GitHub

**Identificador:** `RGM-15`
**Épica:** RGM-1
**Traza:** prompt maestro §55 (R2 · importar las estrellas de GitHub), adelantado por [ADR-0014](../adr/0014-descubrimiento-adelantado-sin-oauth.md)
**Prioridad:** should-have · **Entrega:** final · **Spec:** [`specs/discovery`](../specs/discovery/spec.md), requisitos «Importar mis estrellas de GitHub», «La conexión es de la cuenta», «El corpus no pide a GitHub lo que ya tiene» y «La pantalla de estrellas»

## Historia

> Como persona que marca con estrella en GitHub lo que le interesa, quiero conectar mi usuario y que mis estrellas entren solas en mi biblioteca, para no tener que pegar una a una las URLs que ya guardé allí.

## Criterios de aceptación

**CA-1 · Conectar sin contraseña**
DADO mi usuario de GitHub, escrito suelto, con `@` o como URL del perfil
CUANDO lo conecto
ENTONCES el sistema comprueba que existe, me dice que está importando, y no me pide ninguna contraseña ni permiso de GitHub.

**CA-2 · Las estrellas entran en mi biblioteca**
DADA la conexión hecha
CUANDO termina la importación
ENTONCES veo mis estrellas como tarjetas, con su metadata y, si la IA está activa, su resumen y categorías; veo cuántas estrellas hay, cuántas entraron nuevas y cuándo se sincronizó.

**CA-3 · Sin duplicados**
DADO un repositorio que ya estaba en mi biblioteca o en el corpus
CUANDO sincronizo otra vez
ENTONCES no aparece dos veces, no cuenta como nuevo y no se vuelve a analizar.

**CA-4 · Es mía**
DADA mi conexión
CUANDO otra cuenta lee o borra su conexión
ENTONCES no ve ni toca la mía, y sus estrellas no entran en mi biblioteca ni las mías en la suya.

**CA-5 · Errores claros**
DADO un usuario que GitHub no conoce, un nombre que GitHub no admite o el límite de GitHub
CUANDO conecto
ENTONCES veo el motivo junto al campo y no se guarda nada a medias.

**CA-6 · Desconectar**
DADA mi conexión
CUANDO desconecto
ENTONCES deja de sincronizar y lo ya importado se queda en mi biblioteca.

## Fuera de alcance

- Estrellas privadas y acceso con GitHub (OAuth): R2, con Auth.js ([ADR-0013](../adr/0013-sesion-propia-en-vez-de-authjs.md)).
- Sincronización automática diaria: RGM-16.
- Quitar de la biblioteca lo que deja de tener estrella: la biblioteca es de la persona, no un espejo de GitHub.
