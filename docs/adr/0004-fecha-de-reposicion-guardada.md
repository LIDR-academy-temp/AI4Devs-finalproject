# ADR-0004 · La fecha de reposición se calcula al vender, se guarda y se redondea hacia abajo

**Estado:** Reemplazado por [ADR-0011](0011-cobertura-por-mascota-y-arrastre.md) · **Fecha:** 2026-12-05 · **Decide:** Israel Axel Zeromski

## Contexto
Tres pantallas dependen de la fecha en que se termina cada bolsa: Avisos del día, Ventas recuperadas y Pedido sugerido. La fecha sale de la bolsa, la cantidad, el peso de cada mascota y la tabla de gramos del producto, datos que pueden cambiar después de la venta (la mascota engorda, se corrige la tabla). Además, `bolsas × kg × 1000 ÷ gramos` casi nunca da un número entero de días.

## Decisión
1. El cálculo vive en una **función pura** (`replenish.Calculate`) sin acceso a HTTP ni a la base.
2. Se ejecuta **al registrar o corregir una venta**, y su resultado (`daily_grams_total` y `replenish_on`) **se guarda** en la venta.
3. La duración se **redondea hacia abajo** a días enteros: 37,5 días → 37.
4. Si el dueño ajusta el consumo de una mascota (HU-06), se recalcula la fecha de su compra **activa**; las ventas viejas no se tocan.

## Alternativas descartadas
- **Calcular la fecha al vuelo en cada consulta:** siempre "actualizada", pero cambiar el peso de una mascota movería en silencio fechas pasadas, el panel de recuperadas daría números distintos cada día y las consultas de las tres pantallas serían mucho más complejas.
- **Redondear al día más cercano o hacia arriba:** en la mitad de los casos el aviso llegaría el día en que la bolsa ya se terminó, justo cuando el cliente sale a comprar a otro lado.

## Consecuencias
- ✅ Las pantallas solo filtran por `replenish_on`, con un índice: consultas simples y rápidas.
- ✅ Cada venta guarda con qué consumo se calculó su fecha, así que se puede explicar ("se calculó con 400 g diarios").
- ✅ La regla más importante del producto se testea sin base de datos.
- ⚠️ Si cambia la tabla de gramos de un producto, las ventas existentes no se recalculan solas. Es lo esperado: la fecha refleja lo que se sabía al vender.
- ⚠️ El aviso puede llegar hasta un día antes de lo exacto. Es preferible a que llegue tarde.
