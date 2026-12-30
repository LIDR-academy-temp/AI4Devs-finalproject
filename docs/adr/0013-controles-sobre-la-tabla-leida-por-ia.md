# ADR-0013 · Controles de plausibilidad, unidades y privacidad sobre la tabla leída por IA

**Estado:** Aceptado · **Fecha:** 2026-12-05 · **Decide:** Israel Axel Zeromski · **Complementa a:** [ADR-0006](0006-ia-solo-para-leer-tablas.md)

## Contexto
El [ADR-0006](0006-ia-solo-para-leer-tablas.md) limita la IA a proponer la tabla de gramos, con confirmación humana. La revisión de QA marcó que "confirmar" era un solo toque sin más control: la propuesta solo se validaba por "sin superposiciones y positivos". Las bolsas reales traen tazas en lugar de gramos, rangos de gramos ("90–110 g"), libras, columnas por edad o actividad, y tablas por puntos en lugar de rangos. Un dueño apurado puede confirmar sin mirar, y el error se convierte en una fecha equivocada en silencio. Además, una foto de celular trae metadatos (ubicación) y suele superar el tamaño que acepta la API.

## Decisión
1. **En el navegador, antes de subir:** la foto se redimensiona (lado mayor ≤ 1568 px) y se re-codifica en JPEG, lo que **elimina EXIF y ubicación**. **En el servidor, antes de enviarla a la IA:** la imagen se decodifica y se vuelve a codificar, así los metadatos se pierden aunque el pedido no venga de la pantalla. El servidor no recibe ni reenvía ningún otro dato: solo la imagen.
2. **Respuesta estructurada** con, por fila: peso desde, peso hasta (o abierto), gramos diarios, y una marca de confianza; más la **unidad detectada** y la **columna elegida** si la tabla tiene varias (por ejemplo, "adulto, actividad normal"). Si la tabla tiene varias columnas, la respuesta las trae todas y marca la sugerida: el dueño cambia de columna sin volver a subir la foto.
3. **Rechazo automático** (se ofrece la carga manual): unidad distinta de gramos (tazas, onzas), tabla sin rangos de peso, o ninguna fila válida.
4. **Valores dudosos marcados** para revisión: rangos de gramos (se propone el mayor), filas de baja confianza, huecos entre rangos, y consumo implausible (gramos diarios ÷ peso medio del rango fuera de 8 a 80 g por kg).
5. **Revisión con la foto al lado**, y el botón "Confirmar" se habilita recién cuando el dueño revisó cada valor marcado.
6. **Origen guardado:** `products.feeding_source` (`manual` | `ai`) para poder auditar.
7. **Umbral para activarla:** en el eval de 20 fotos de bolsas, la función se activa en producción si ≥ 80 % de las tablas salen correctas sin corrección **y ningún error queda sin marcar**. Si no se alcanza, la carga con foto queda apagada y se usa solo la manual.
8. Timeout de 30 s; si vence, se avisa y la carga manual sigue disponible.

## Alternativas descartadas
- **Confiar en la confirmación humana sola:** es el control que menos funciona cuando hay apuro en el mostrador.
- **Convertir tazas a gramos automáticamente:** depende de la densidad de cada alimento; un error sistemático peor que pedir la carga manual.

## Consecuencias
- ✅ Los errores típicos de lectura se ven antes de guardar, no después en una fecha mal calculada.
- ✅ La foto que sale del navegador no lleva la ubicación del local ni del dueño.
- ⚠️ Más trabajo en la pantalla de revisión; por eso HU-10 es Should y va después del núcleo.
