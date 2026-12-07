# ADR-0011 · La cobertura se lleva por mascota, con arrastre confirmado y transiciones reversibles

**Estado:** Aceptado · **Fecha:** 2026-12-05 · **Decide:** Israel Axel Zeromski · **Reemplaza a:** [ADR-0004](0004-fecha-de-reposicion-guardada.md)

## Contexto
El [ADR-0004](0004-fecha-de-reposicion-guardada.md) guardaba la fecha de reposición al vender, y la regla de "compra superada" daba por terminada una compra en cuanto el cliente compraba algo para **alguna** de sus mascotas. La revisión de QA y desarrollo encontró casos comunes del mostrador que salían mal:
- **Bolsa compartida parcialmente superada:** Toby y Luna comparten la bolsa A; si después se vende otra bolsa solo para Toby, A desaparecía y **Luna nunca recibía aviso**.
- **Compra anticipada:** si el cliente compra antes de terminar la bolsa, lo que le quedaba se perdía.
- **Cambio de peso, cachorros y mascotas que se van:** cambiar el peso no recalculaba nada, y borrar una mascota dejaba ventas sin mascotas.
- **Mascota sin gramos para el producto:** la venta quedaba bloqueada en el mostrador.
- **Aritmética:** con kg decimales, un cálculo con punto flotante podía dar 29 días en vez de 30.

Una segunda revisión del primer borrador de este ADR marcó que **arrastrar automáticamente** lo que "quedaba" acumula error sin límite (si la mascota come más que la tabla, cada compra arrastra gramos que no existen y el aviso llega cada vez más tarde); que una venta con fecha pasada podía hacer **crecer** el remanente; que deshacer una venta en medio de una cadena dejaba dos bolsas activas para la misma mascota; y que dos ventas simultáneas podían hacer lo mismo.

## Decisión
1. **Se mantiene del ADR-0004:** el cálculo es una **función pura** (`replenish`), su resultado (`daily_grams_total`, `replenish_on`) **se guarda** en la venta, y la duración se **redondea hacia abajo**.
2. **Aritmética entera en gramos:** el producto guarda `bag_grams`; `días = ⌊gramos ÷ consumo diario⌋` con enteros.
3. **Cobertura por mascota:** cada fila de `sale_pets` tiene `left_on` y `left_reason` (`new_sale`, `pet_inactive`). La venta lleva un `coverage_version` que sube **solo cuando una mascota deja la bolsa**: es lo que permite volver a avisar por la mascota que queda, sin re-avisar por un simple cambio de peso o de ajuste. Una venta está **activa** mientras tenga alguna mascota sin `left_on`. **Invariante en la base:** un índice único parcial `sale_pets(pet_id) WHERE left_on IS NULL` impide que una mascota tenga dos bolsas activas, aunque haya dos ventas simultáneas.
4. **Al registrar una venta B**, para cada bolsa activa A que comparte mascotas con B:
   - las mascotas en común reciben `left_on = B.sold_on`;
   - **si a A le quedan mascotas**, A se recalcula desde `B.sold_on` con lo que quedaba: `remanente = max(0, A.grams_at_calc − (B.sold_on − A.calc_from) × A.daily_grams_total)` ÷ consumo de las que quedan;
   - **si A queda sin mascotas**, se cierra: conserva sus últimos valores (no se recalcula más).
5. **Arrastre solo confirmado:** si a la bolsa cerrada A le quedaba según el cálculo **más del 20 %** y era del mismo producto, la pantalla pregunta "¿Le queda alimento de la bolsa anterior?". Por defecto "No, se le terminó": **no se arrastra nada** (el aviso llega antes, no tarde) y, si la bolsa se terminó al menos 5 días antes de lo calculado, se ofrece ajustar el consumo al observado (`gramos de A ÷ días que duró`). Con "Sí, le queda" se suma el remanente a `B.carried_grams`. Así el error no se acumula sin que un humano lo confirme, y cuando el cálculo falla se corrige con un dato real.
6. **Orden de los eventos:** `B.sold_on` no puede ser anterior al último evento de sus mascotas (la última venta o el último recálculo de sus bolsas activas). Para cargar una venta olvidada se corrige primero la posterior; si esa ya no se puede corregir (ventana de medición cerrada), la venta olvidada se carga con la fecha de hoy. Así el remanente nunca crece.
7. **Recalcular desde hoy** con la fórmula del remanente cuando cambia el peso de una mascota, su ajuste de gramos o se da de baja. Al cambiar el peso, los ajustes de esa mascota se borran salvo que el dueño elija mantenerlos (un ajuste cargado para un cachorro de 5 kg no tiene que congelarlo a los 9 kg).
8. **Transiciones reversibles:** cada recálculo de una bolsa guarda en `sale_recalcs` el estado anterior (`calc_from`, `grams_at_calc`, `daily_grams_total`, `replenish_on`, `coverage_version`), la causa y la venta que lo provocó. **Solo se puede corregir o borrar la última venta de sus mascotas**, y solo si después no hubo otro evento sobre ellas: deshacerla restaura exactamente los estados guardados. Con esa restricción no hay cadenas que reconstruir.
9. **Medición congelada:** la venta guarda `target_on` (la fecha calculada al registrarla) para medir el efecto ([ADR-0008](0008-medicion-con-grupo-de-control.md)). Como la medición usa `target_on` y nunca `replenish_on`, **los recálculos están permitidos siempre** (una venta tardía para una sola de dos mascotas tiene que poder cerrar la bolsa vieja); lo que no se permite en una bolsa con la ventana cerrada (`target_on + 30 < hoy`) es **corregirla o borrarla**.
10. **Ajuste por mascota y producto** (`pet_overrides`), y **sin bloqueo en el mostrador:** si una mascota no tiene ajuste ni rango, la API responde `422` con `code: grams_required`, la pantalla pide los gramos y quedan como ajuste.
11. **Tabla de gramos:** el último rango puede ser abierto (`[40,)`); los huecos se rechazan en la aplicación; ante un rango de gramos impreso ("90–110 g") se carga el mayor.
12. **Concurrencia:** la transacción bloquea primero las filas de `pets` involucradas, **ordenadas por id**, y después las bolsas activas; el índice único del punto 3 es la red de seguridad.

## Alternativas descartadas
- **Mantener la regla de "superada" por cualquier mascota en común:** pierde avisos de mascotas que siguen comiendo de una bolsa compartida.
- **Arrastrar siempre el remanente calculado:** acumula el error del consumo de compra en compra y atrasa los avisos justo a las mascotas que más comen.
- **No arrastrar nunca:** simple y conservador, pero quien compra con anticipación recibe avisos demasiado temprano. La pregunta solo aparece cuando la diferencia es grande.
- **Permitir corregir cualquier venta y reconstruir todo desde eventos:** posible, pero exige modelar la historia completa (event sourcing) para un caso raro en el mostrador.
- **Estimar solo por el intervalo histórico de compras del cliente:** no sirve para la primera compra ni para bolsas compartidas. Queda como alternativa si la hipótesis 2 (precisión) falla.

## Consecuencias
- ✅ Ninguna mascota que sigue comiendo de una bolsa queda sin aviso, y nunca tiene dos bolsas activas.
- ✅ El error de consumo no se acumula: se corrige con lo observado.
- ✅ La lógica de transición (qué bolsas se tocan, qué se guarda) también es pura y se testea con invariantes: una sola bolsa activa por mascota, el remanente nunca crece, deshacer deja todo como estaba.
- ⚠️ Registrar una venta puede actualizar otras ventas en la misma transacción.
- ⚠️ Una venta vieja mal cargada solo se corrige si es la última de sus mascotas y su ventana sigue abierta.
- ⚠️ Una mascota que come de dos bolsas principales a la vez no está soportada (no-alcance); se resuelve con el ajuste de gramos.
