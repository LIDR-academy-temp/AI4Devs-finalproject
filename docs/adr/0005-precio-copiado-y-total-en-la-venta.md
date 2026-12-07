# ADR-0005 · La venta copia el precio por bolsa y guarda el total cobrado

**Estado:** Aceptado · **Fecha:** 2026-12-05 · **Decide:** Israel Axel Zeromski

## Contexto
El panel de Ventas recuperadas muestra cuánta plata trajeron los avisos: es el argumento de venta del producto. En Argentina los precios del alimento cambian seguido, y en el mostrador es común hacer un descuento. El dueño quiere ver el total de cada venta con su desglose ("2 × $45.900 = $91.800").

## Decisión
Cada venta guarda dos valores en centavos:
- `unit_price_cents`: el precio por bolsa **copiado** del producto en el momento de vender.
- `total_cents`: el total cobrado. El sistema propone `bolsas × precio por bolsa` y el dueño lo puede corregir.

El panel suma `total_cents`. La plata siempre es un entero de centavos, nunca un número con decimales.

## Alternativas descartadas
- **Guardar solo la referencia al producto y leer su precio actual:** una suba de precios cambiaría retroactivamente el monto recuperado de meses anteriores.
- **Guardar solo el total:** no se podría mostrar el desglose ni detectar descuentos.
- **Guardar montos como `float`:** los errores de redondeo en sumas de dinero son inaceptables.

## Consecuencias
- ✅ El panel de recuperadas es estable: lo que se mostró un mes no cambia después.
- ✅ Se puede ver el descuento de cada venta (`bags × unit_price_cents − total_cents`).
- ⚠️ Hay un dato redundante a propósito (el precio por bolsa existe en el producto y en la venta). Es un historial, no una copia que haya que mantener sincronizada.
