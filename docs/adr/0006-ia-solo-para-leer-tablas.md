# ADR-0006 · La IA solo lee la tabla de la bolsa, con confirmación humana y sin datos de clientes

**Estado:** Aceptado · **Fecha:** 2026-12-05 · **Decide:** Israel Axel Zeromski

## Contexto
Cargar a mano la tabla de gramos diarios de cada producto es la mayor barrera para empezar a usar el sistema (HU-10). Un modelo de IA con visión puede leer la tabla impresa en la bolsa a partir de una foto. Pero un valor mal leído produce una fecha de reposición equivocada sin que nadie lo note, cada lectura tiene un costo por uso, y el sistema maneja datos personales de clientes (nombre y teléfono).

## Decisión
1. La IA se usa **únicamente** para proponer la tabla de gramos a partir de una foto de la bolsa.
2. La propuesta **nunca se guarda sola**: el dueño la revisa, la corrige si hace falta y la confirma (RF-16).
3. A la API **solo se envía la foto de la bolsa**; nunca datos de clientes, mascotas ni ventas (RNF-06).
4. La integración va detrás de una interfaz (`FeedingTableExtractor`) con un adaptador para la API de Anthropic. Si no hay clave configurada o la API falla, la carga manual sigue funcionando.
5. La respuesta del modelo se pide en un **formato estructurado** (lista de rangos y gramos) y se valida con las mismas reglas que la carga manual (sin superposiciones, valores positivos) antes de mostrarla.
6. El modelo concreto se elige **midiendo**: un eval con 10 a 20 fotos reales de bolsas compara el modelo más barato contra uno más capaz, por porcentaje de tablas correctas sin corregir.

## Alternativas descartadas
- **OCR clásico + reglas:** gratis, pero las tablas de las bolsas tienen formatos muy distintos (columnas por peso, por edad, por actividad) y fallaría seguido.
- **Guardar la propuesta de la IA sin confirmación:** más rápido, pero convierte un error de lectura en una fecha de reposición equivocada en silencio.
- **IA también para redactar los mensajes:** descartado en el PRD; la plantilla fija resuelve lo mismo sin costo ni riesgo.

## Consecuencias
- ✅ La IA aporta donde más ayuda (la carga inicial) sin poder romper el cálculo.
- ✅ No hay datos personales en la API externa.
- ✅ El modelo se puede cambiar sin tocar el resto del sistema.
- ⚠️ Costo por uso; bajo, porque solo se usa al cargar un producto nuevo.
- ⚠️ La calidad depende de la foto. La pantalla tiene que aceptar el error ("no se pudo leer") y ofrecer la carga manual.
