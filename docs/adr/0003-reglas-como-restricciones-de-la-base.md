# ADR-0003 · Las reglas de una sola tabla son restricciones de PostgreSQL

**Estado:** Aceptado · **Fecha:** 2026-12-05 · **Decide:** Israel Axel Zeromski

## Contexto
Varias reglas del producto, si se rompen, arruinan el cálculo en silencio: dos rangos de peso superpuestos para el mismo producto darían dos consumos posibles; un peso cero dividiría por cero; dos avisos para la misma venta duplicarían el panel. En el curso se vio que una regla escrita "es una petición, no una garantía" (módulos 5 y 8).

## Decisión
Toda regla que se pueda expresar **dentro de una tabla** va como restricción de la base: `CHECK` (pesos y montos positivos, especies válidas), `UNIQUE` (teléfono del cliente, un aviso por venta) y una **restricción de exclusión** con `btree_gist` para que los rangos de peso de un producto no se superpongan. Las reglas que **cruzan tablas** (la mascota es del cliente de la venta y de la especie del producto) se validan en la aplicación, dentro de la misma transacción.

## Alternativas descartadas
- **Validar todo en la aplicación:** más simple de escribir, pero cualquier camino que se olvide de validar (un script, una carga de datos de ejemplo, un endpoint nuevo) deja pasar datos rotos.
- **Triggers para las reglas que cruzan tablas:** cubrirían todo en la base, pero esconden lógica de negocio donde es difícil de testear y de leer.

## Consecuencias
- ✅ Los datos inválidos no pueden entrar por ningún camino.
- ✅ Cada restricción tiene un test que la **ve fallar** con un dato inválido (T-DB-01).
- ⚠️ La aplicación tiene que traducir los errores de la base (por ejemplo, la violación de exclusión) a mensajes claros con código `422`.
- ⚠️ Ata el proyecto a PostgreSQL (`numrange` y `EXCLUDE` no existen en todas las bases). Es aceptable: no está previsto cambiar de motor.
