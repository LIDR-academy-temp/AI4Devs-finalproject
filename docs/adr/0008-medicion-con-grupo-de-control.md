# ADR-0008 · El efecto de los avisos se mide contra un grupo de control de clientes

**Estado:** Aceptado · **Fecha:** 2026-12-05 · **Decide:** Israel Axel Zeromski

## Contexto
El argumento de venta del producto es el dinero que traen los avisos. La v1.1 del PRD contaba como "recuperada" cualquier compra en los 7 días posteriores al aviso, con un objetivo de retorno ≥ 70 %. Pero el aviso sale cerca de cuando el cliente fiel iba a volver igual: esa métrica **cuenta como mérito del sistema compras que habrían ocurrido de todas formas**, y no permite validar la hipótesis 1 ("avisar hace volver **más que no avisar**").

Una segunda revisión del diseño con grupo de control marcó además que: sortear **por venta** contamina el control (el aviso de una bolsa hace volver al cliente por todas); medir contra una fecha que se recalcula sesga el resultado (la charla por WhatsApp lleva a ajustar consumos solo en el grupo avisado); volver "a tiempo" (7 días) mide **cuándo** vuelve el cliente, no si la venta se perdió; un panel mensual nunca junta muestra en un local chico; y mostrar plata con un efecto no concluyente repite el sesgo original.

## Decisión
1. **Se sortea por cliente**, una sola vez, al registrar su primer consentimiento: con la probabilidad configurada (`settings.holdout_percent`, **50 %** durante el piloto) queda en el **grupo de control** (`customers.holdout = true`). El grupo de control recibe lo mismo que recibe hoy cualquier cliente del local: ningún aviso. El azar viene de una fuente inyectable.
2. Los clientes del grupo de control **no aparecen en Avisos del día ni en "clientes en riesgo"** mientras dure el piloto. El dueño se compromete a no contactarlos por fuera del sistema; atenderlos cuando vienen es lo normal.
3. **Fecha de medición congelada:** cada venta guarda `target_on`, la fecha de reposición calculada **al registrarla**. Los recálculos posteriores mueven `replenish_on` (lo que ve Avisos), nunca `target_on`; la única excepción es corregir la venta antes de que entre en la ventana de aviso (punto 10c).
4. **Unidad de análisis: la bolsa** (venta no inicial), con el **intervalo calculado por bootstrap remuestreando clientes** (1.000 réplicas), porque las bolsas de un mismo cliente no son independientes.
5. **Resultado principal — venta no perdida:** existe una venta posterior del mismo cliente con alguna mascota en común y `sold_on ≤ target_on + 30`. Una vuelta después de eso se considera compra perdida (el cliente compró en otro lado en el medio). **Resultado secundario — a tiempo:** lo mismo con `+ 7`.
6. **Cohorte:** bolsas no iniciales de clientes que tenían consentimiento **cuando la bolsa entró en la ventana de aviso** (`consent_at ≤ target_on − 3`), con `target_on + 30 < hoy`. Las ventas iniciales (fecha aproximada) no entran. Las bolsas de mascotas que después se dieron de baja **siguen en la cohorte**: el aviso hace que el dueño se entere antes de las bajas, y excluirlas solo en ese grupo sesgaría el resultado.
7. **Intención de tratar:** el grupo "avisable" incluye las bolsas que el dueño descartó u olvidó avisar.
8. **Período:** por defecto, **todo el piloto acumulado**; se puede pedir un rango de meses. Una bolsa con la ventana cerrada no se puede corregir ni borrar (sí recalcular su `replenish_on`, que la medición no usa): los reportes pasados no cambian.
9. **Decisión con tres salidas:** el efecto (avisables − control, en puntos) se informa con su intervalo del 95 %:
   - **confirmado** si el límite inferior es > 0;
   - **descartado** si el límite superior es menor que el **efecto mínimo que paga el producto**: `precio de referencia ÷ (bolsas avisables por mes × precio promedio por bolsa × margen)`, con el precio de referencia en `settings.reference_price_cents` (PRD §4) y las bolsas por mes calculadas como bolsas avisables de la cohorte ÷ meses del período;
   - **no concluyente** en otro caso;
   - **datos insuficientes**, como estado aparte, si hay menos de 30 clientes con bolsas en alguno de los dos grupos.

   Con un solo local, el intervalo mide unos ± 14 puntos: el piloto confirma con un 80 % de probabilidad efectos de unos 20 puntos o más, pero en la práctica **no puede descartar** el producto. Descartar exige varios locales (punto 11), y la medición tiene un final definido (PRD §4).
10. **Plata solo con efecto confirmado:** ventas extra = efecto × bolsas avisables; monto atribuible = ventas extra × precio promedio **por bolsa** de las ventas de retorno (para no contar dos veces una venta que es retorno de dos bolsas), informado como rango (con los límites del intervalo); ganancia atribuible = monto × `settings.margin_percent`. Si el efecto no está confirmado, la pantalla dice "todavía no se puede atribuir plata a los avisos".

10b. **Fecha de decisión fija:** la fecha de cierre de cada fase se carga **antes de empezar** (`settings.pilot_ends_on`). Antes de esa fecha el panel muestra el estimado marcado como **"provisorio"** y no muestra el estado; el estado (confirmado, descartado, no concluyente) se calcula **una sola vez**, con las bolsas cerradas a esa fecha. Así mirar el panel todos los días no infla los falsos positivos.
10c. **Corregir una venta** solo vuelve a calcular su `target_on` si la bolsa todavía no entró en la ventana de aviso (`hoy < target_on − 3`): después de eso el dueño ya pudo hablar con el cliente y la fecha de medición queda fija.
10d. **Liberar el grupo de control:** al terminar el piloto (nunca antes de `settings.pilot_ends_on`), el dueño puede liberar el grupo de control. Se guarda la fecha (`settings.holdout_released_on`) y, desde entonces, esos clientes son avisables. **`customers.holdout` no se pisa:** el reporte del piloto sigue separando los dos grupos, y solo cuenta las bolsas cuya ventana de 30 días ya había cerrado al liberar. No se puede deshacer.
11. **Varios locales (fase 2):** cada instalación exporta un resumen **agregado y sin datos personales** (por cliente seudónimo: grupo, bolsas, bolsas no perdidas); se combinan y se aplica el mismo bootstrap por cliente estratificado por local.

## Alternativas descartadas
- **Mantener "compra en 7 días tras el aviso":** mide lealtad, no efecto.
- **Sortear por venta:** más muestra, pero el aviso de una bolsa contamina a las bolsas de control del mismo cliente.
- **Comparar contra la tasa de retorno histórica del local:** no existe ese dato antes de usar el sistema, y la inflación y la estacionalidad cambian el comportamiento.
- **Medir contra `replenish_on` (recalculable):** sesga el resultado a favor de los avisos.
- **Ocultarle el grupo de control al dueño:** engañoso; tiene que aceptar no avisar a la mitad de sus clientes durante el piloto para saber si el producto le sirve.

## Consecuencias
- ✅ La hipótesis 1 se valida o se refuta con un número honesto, estable en el tiempo y con su incertidumbre; "no concluyente" no se confunde con "refutado".
- ✅ El grupo de control también mide la **precisión de la fecha** sin el sesgo del aviso (hipótesis 2).
- ✅ El grupo de control no pierde nada respecto de hoy: hoy nadie recibe avisos.
- ⚠️ El dueño avisa solo a la mitad de sus clientes durante el piloto. Después se libera el grupo de control (punto 10d).
- ⚠️ El dueño puede deducir quién está en control (nunca aparece en Avisos). Es una limitación aceptada y declarada.
- ⚠️ El resultado principal recién se conoce 30 días después de la fecha de cada bolsa: el piloto dura 24 semanas.
- ⚠️ Con un local de ~100 clientes habituales el piloto confirma con un 80 % de probabilidad efectos de **unos 20 puntos o más** (PRD §4) y no puede descartar. Para medir efectos menores o descartar hace falta la fase 2 con varios locales.
