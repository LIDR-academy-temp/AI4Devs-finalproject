# Registro de decisiones (ADR)

> Cada archivo registra **una** decisión técnica con su contexto, las alternativas que se descartaron y sus consecuencias. Es el único documento de la documentación viva que **no se genera del código**: guarda el porqué, que el código no puede contar.
> Un ADR aceptado no se edita. Si la decisión cambia, se escribe uno nuevo que lo **reemplaza** y se marca el viejo como "Reemplazado por ADR-XXXX".

| # | Decisión | Estado | Fecha |
|---|---|---|---|
| [0001](0001-go-liviano-sin-orm.md) | Backend en Go liviano: `chi`, `pgx` + `sqlc` y `goose`, sin framework ni ORM | Aceptado | 2026-12-05 |
| [0002](0002-spa-servida-por-el-binario.md) | La SPA de React se sirve desde el mismo binario de Go | Aceptado | 2026-12-05 |
| [0003](0003-reglas-como-restricciones-de-la-base.md) | Las reglas de una sola tabla son restricciones de PostgreSQL | Aceptado | 2026-12-05 |
| [0004](0004-fecha-de-reposicion-guardada.md) | La fecha de reposición se calcula al vender, se guarda y se redondea hacia abajo | Reemplazado por [0011](0011-cobertura-por-mascota-y-arrastre.md) | 2026-12-05 |
| [0005](0005-precio-copiado-y-total-en-la-venta.md) | La venta copia el precio por bolsa y guarda el total cobrado | Aceptado | 2026-12-05 |
| [0006](0006-ia-solo-para-leer-tablas.md) | La IA solo lee la tabla de la bolsa, con confirmación humana y sin datos de clientes | Aceptado (complementado por [0013](0013-controles-sobre-la-tabla-leida-por-ia.md)) | 2026-12-05 |
| [0007](0007-avisos-por-link-de-whatsapp.md) | Los avisos se mandan con un link `wa.me`, no con la API de WhatsApp | Aceptado | 2026-12-05 |
| [0008](0008-medicion-con-grupo-de-control.md) | El efecto de los avisos se mide contra un grupo de control de clientes | Aceptado | 2026-12-05 |
| [0009](0009-una-instalacion-por-local-sin-registro-publico.md) | Una instalación por local y cuentas creadas por consola, sin registro público | Aceptado | 2026-12-05 |
| [0010](0010-privacidad-de-los-clientes-del-local.md) | Privacidad de los clientes del local: consentimiento con respaldo, baja, seudonimización y retención | Aceptado | 2026-12-05 |
| [0011](0011-cobertura-por-mascota-y-arrastre.md) | La cobertura se lleva por mascota, con arrastre confirmado y transiciones reversibles | Aceptado | 2026-12-05 |
| [0012](0012-telefonos-normalizados-con-libphonenumber.md) | Los teléfonos se normalizan con libphonenumber, región Argentina | Aceptado | 2026-12-05 |
| [0013](0013-controles-sobre-la-tabla-leida-por-ia.md) | Controles de plausibilidad, unidades y privacidad sobre la tabla leída por IA | Aceptado | 2026-12-05 |
