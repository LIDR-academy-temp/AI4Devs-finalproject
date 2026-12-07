# PRD · Reponé a tiempo (MVP)

> **Estado:** v2.2 · 2026-12-07 · Autor: Israel Axel Zeromski
> Documento de producto: define **qué** se construye y **por qué**. El **cómo** técnico está en [`arquitectura.md`](arquitectura.md), [`modelo-datos.md`](modelo-datos.md), [`api/openapi.yaml`](api/openapi.yaml) y los [ADR](adr/README.md).
> **Cambios de la v2.0 y v2.1** (después de dos rondas de revisión interdisciplinaria de documentación, QA y desarrollo): la métrica de valor se mide contra un **grupo de control de clientes**, con fecha de medición congelada y plata solo si el efecto está confirmado (§9, [ADR-0008](adr/0008-medicion-con-grupo-de-control.md)); se agregan **privacidad y consentimiento** (§8, [ADR-0010](adr/0010-privacidad-de-los-clientes-del-local.md)); el acceso pasa a ser **sin registro público** ([ADR-0009](adr/0009-una-instalacion-por-local-sin-registro-publico.md)); el cálculo pasa a ser **por mascota**, con arrastre de lo que quedaba solo si el dueño lo confirma ([ADR-0011](adr/0011-cobertura-por-mascota-y-arrastre.md)); se agrega un **plan de validación con criterios de corte** (§4).
> **Cambios de la v2.2:** se deja explícito el **techo del efecto** que puede medir el piloto (§4), y se define el **corte del máster** (§5.1).
> Los plazos (3, 7, 14 y 30 días) y el porcentaje del grupo de control son valores iniciales configurables.

## 1. El problema

El alimento para mascotas es una **compra que se repite**: cada cliente vuelve cuando se le termina la bolsa. En un pet shop de barrio nadie lleva la cuenta de cuándo le toca a cada uno. Si el cliente se queda sin alimento un día que no puede pasar por el local, lo compra en el súper o por internet, y **esa venta se pierde sin que el dueño se entere**. Repetido, ese cliente deja de volver.

Al mismo tiempo, el dueño compra a sus proveedores **a ojo**, sin saber cuánta demanda de sus clientes habituales viene en las próximas semanas.

**Qué sabemos y qué no.** Lo anterior es una **hipótesis de problema**, construida desde la observación del rubro, **no un hecho medido**: todavía no hay datos de cuántas ventas se pierden ni entrevistas registradas. Por eso el MVP no se justifica por el problema sino por su capacidad de **medirlo** barato (§4): si el problema no existe o el aviso no cambia el comportamiento, el piloto lo muestra en pocas semanas y con poca inversión.

## 2. Usuarios

| Usuario | Qué hace hoy | Qué necesita |
|---|---|---|
| **Dueño o encargado de un pet shop chico** (1 local, 1 a 3 personas atendiendo). Usuario principal y quien paga. | Atiende de memoria. Algunos anotan en un cuaderno o en un Excel; pocos avisan a sus clientes de forma sistemática. Compra al proveedor según lo que ve en la estantería. | Saber a quién avisar cada día sin pensarlo, saber si avisar le rinde, y anticipar cuánto le van a pedir sus clientes habituales. |
| **Empleado del local** (opcional). | Atiende el mostrador. | Registrar ventas y mandar avisos con su propio acceso, sin compartir la contraseña del dueño. |
| **Cliente del pet shop** (dueño de la mascota). No usa la app. | Se acuerda de comprar cuando ya se le terminó o le queda poco. | Que le avisen antes, por un canal que ya usa (WhatsApp), **solo si aceptó**, y poder dejar de recibir avisos cuando quiera. |

**Quién NO es usuario en el MVP:** cadenas con varios locales, veterinarias (venden alimento, pero su negocio es otro) y tiendas solo online.

## 3. Propuesta de valor

> **Avisá a tiempo, medí cuánto te rinde y anticipá lo que te van a pedir.**

Un sistema que, a partir de las ventas de alimento que el local registra en el mostrador, **calcula cuándo se le termina la bolsa a cada mascota**, le arma al dueño la lista de a quién avisar, le **muestra cuántas ventas extra le trajeron los avisos comparando contra clientes a los que no se avisó**, y le **muestra la demanda prevista** de cada producto. Solo con clientes que aceptaron recibir avisos, con respaldo de ese consentimiento, y sin mandar datos de clientes a ningún servicio salvo la infraestructura que los aloja y el WhatsApp desde el que el local envía cada aviso (RNF-03).

### 3.1 Por qué no alcanza con lo que ya existe

| Alternativa | Qué resuelve | Qué no resuelve |
|---|---|---|
| **Cuaderno o memoria** | Nada que configurar. | No escala más allá de pocos clientes; no avisa; no mide. |
| **Planilla (Excel o Google Sheets)** con fórmula de fecha y link `wa.me` | La fecha simple de una bolsa para una mascota, en una hora de armado. | Bolsa compartida, compras anticipadas, cambio de peso, lista diaria sin filtrar a mano, uso cómodo en el celular del mostrador, y sobre todo **saber si avisar rinde**. Además los teléfonos quedan en un archivo sin control de acceso. |
| **WhatsApp Business** (etiquetas, respuestas rápidas, catálogo) | El canal y las plantillas de texto. | No sabe cuándo se termina la bolsa de nadie: el dueño tiene que decidir a quién escribir. |
| **Sistema de gestión o punto de venta del local** | Cobro, factura, a veces stock. | En general no modelan mascotas ni consumo, así que no calculan reposición ni avisan. |

**Diferencial:** el cálculo de reposición por mascota (con bolsa compartida y compras anticipadas), la lista diaria lista para tocar, y la **medición honesta del efecto** con grupo de control. Si en el piloto el diferencial no se nota frente a una planilla, el proyecto se replantea (§4).

**Costo de uso aceptado:** registrar la venta de alimento en el mostrador (~20 s) además del cobro habitual. Es la fricción principal y se mide (§9, uso diario).

### 3.2 Modelo de negocio (hipótesis)

- **Suscripción mensual por local.** Precio de referencia a validar en entrevistas: el **equivalente a una bolsa chica de alimento premium por mes** (del orden de US$ 10 a 15). Se expresa en bolsas porque en Argentina el precio en pesos cambia seguido.
- **Regla de valor:** el producto se justifica si la **ganancia atribuible** a los avisos (monto atribuible × margen del local, §9) supera el precio.
- **Costo de servir a un local:** una instalación por local ([ADR-0009](adr/0009-una-instalacion-por-local-sin-registro-publico.md)): una máquina chica en Fly.io más una base en Neon, del orden de US$ 5 a 10 por mes, más ~1 hora de alta por consola. **Contra un precio de US$ 10 a 15, el margen es chico**: sirve para el piloto y los primeros locales, no para vender a escala. Venderlo a muchos locales exige pasar a multi-tenant (una sola instalación para todos), que es el primer trabajo después de validar.
- En el MVP no hay cobro (no-alcance): se valida la disposición a pagar en el cierre del piloto.

## 4. Hipótesis y plan de validación

| # | Hipótesis | Cómo se valida | Se sigue si… | Se replantea si… |
|---|---|---|---|---|
| H0 | **El problema existe:** los locales tienen clientes recurrentes de alimento y no les avisan de forma sistemática. | **Antes de construir:** 5 entrevistas a dueños de pet shops (guion abajo). | ≥ 3 de 5 tienen ≥ 100 clientes habituales de alimento (por debajo de eso, el piloto no junta datos suficientes para H1), no avisan hoy de forma sistemática y aceptan registrar la venta en el mostrador durante 24 semanas y no avisar a la mitad de sus clientes durante el piloto. | < 3 de 5 cumplen: se revisa el segmento o el problema antes de escribir código. |
| H1 | **Avisar antes de que se termine la bolsa hace volver más** que no avisar. | **Fase 1:** piloto de 24 semanas en 1 local, con **grupo de control de clientes** sorteado ([ADR-0008](adr/0008-medicion-con-grupo-de-control.md)), medido **acumulado**. Resultado principal: **venta no perdida** (vuelve dentro de los 30 días de la fecha estimada). | **Confirmado:** el límite inferior del intervalo del 95 % del efecto es > 0. | **No concluyente** (lo más probable si el efecto real es chico): pasa a la **fase 2** con 2 o 3 locales y medición combinada. **Descartado** (límite superior menor que el efecto mínimo que paga el producto): solo alcanzable en la fase 2; se abandona o se replantea. Nunca se declara éxito ni fracaso con datos insuficientes. |
| H2 | El cálculo con la tabla de la bolsa y el peso es **lo bastante preciso**. | En el **grupo de control** (no influido por el aviso): diferencia entre la fecha estimada y la compra real. | Mediana del desvío absoluto ≤ 5 días. | Mediana > 5 días: se revisa el cálculo (con más de 10, se cambia a estimar por el intervalo histórico de cada cliente). |
| H3 | Si el dueño **ve lo que le rinde**, sigue usándolo y pagaría. | Uso diario durante el piloto y pregunta de cierre con precio concreto. | Uso ≥ 20 de 30 días y respuesta "lo pagaría a ese precio". | Uso < 20 de 30 días o "no lo pagaría": se investiga por qué antes de seguir (con menos de 15, la fricción de carga mata el producto tal como está). |

**Guion mínimo de la entrevista (H0):** ¿cuántos clientes te compran alimento todos los meses? ¿Cómo sabés cuándo le toca a cada uno? ¿Les escribís hoy? ¿Con qué cobrás y cuánto tardás por venta? ¿Cuánto margen te deja una bolsa? ¿Cargarías cada venta de alimento en el celular si te dijera a quién avisar y cuánto te rinde? ¿Cuánto pagarías por mes? Las respuestas se registran **sin datos personales de los entrevistados** (local anonimizado).

**Diseño del piloto (fase 1):** 1 local con ≥ 100 clientes habituales de alimento, 24 semanas **con fecha de cierre fijada antes de empezar** (el resultado se decide una sola vez, en esa fecha; antes, el panel muestra el estimado como "provisorio"): las primeras 2 de carga (clientes que van viniendo, última compra y, si el local ya tiene una planilla, importación CSV) y 22 de medición. Al dar su consentimiento, **cada cliente se sortea una vez**: la mitad queda en el grupo de control y no recibe avisos durante el piloto (lo mismo que recibe hoy). El dueño conoce y acepta el grupo de control antes de empezar.

**Qué puede detectar, con números honestos:** una bolsa entra en la medición si su fecha estimada más 30 días cae dentro del piloto, así que en 24 semanas cuentan las ventas de los primeros ~100 días. Con ~80 clientes con consentimiento (~40 por grupo) y bolsas de 30 a 50 días, son unas 200 bolsas (~100 por grupo). Con un retorno base del orden del 75 % y el intervalo corregido por cliente, el intervalo del 95 % mide unos **± 14 puntos**: la fase 1 confirma, **con un 80 % de probabilidad, efectos de unos 20 puntos o más** (con 15 puntos, más o menos la mitad de las veces) y no puede descartar el producto. (Con 16 semanas serían ~100 bolsas y ± 18 puntos: por eso el piloto dura 24.)

**El techo del efecto, dicho claro:** con un retorno base del orden del 75 %, el efecto máximo posible es de **25 puntos** (que vuelvan todos los avisados). La fase 1 solo confirma efectos de unos 20 puntos o más, es decir, **casi el techo**: en la práctica, solo si avisar hace volver a casi todos. Con un efecto realista (5 a 15 puntos), lo esperable es que la fase 1 termine **no concluyente**, y eso **no es un fracaso**: es la razón de la fase 2. Además, el 75 % es un supuesto: si las entrevistas de H0 o las primeras semanas muestran otro retorno base, se recalcula lo que el piloto puede detectar antes de seguir.

**Fase 2 y final definido:** si la fase 1 termina no concluyente, la fase 2 suma 2 o 3 locales durante **como máximo 24 semanas más**, con su propia fecha de cierre fijada de antemano y la medición combinada. Si al cierre de la fase 2 sigue no concluyente, **la medición termina**: el producto puede seguir vendiéndose por H3 (el dueño decide con el estimado y su rango a la vista), pero nunca se afirma en la comunicación comercial que los avisos recuperan ventas.

**Efecto mínimo que paga el producto:** precio mensual ÷ (bolsas avisables por mes × precio por bolsa × margen). Ejemplo: con 100 bolsas avisables por mes, $45.000 por bolsa y 25 % de margen, cada punto de efecto es una bolsa extra por mes y $11.250 de ganancia; un precio equivalente a $20.000 se paga con **2 puntos**. Es decir: el producto puede pagarse con efectos que un solo local no alcanza a medir. Por eso la fase 1 sirve para confirmar un efecto grande y la decisión comercial de un resultado no concluyente la toma H3 (el dueño ve el estimado y su rango, y decide si paga) mientras la fase 2 mide con más locales.

## 5. Alcance del MVP (épicas)

| # | Épica | Qué cubre |
|---|---|---|
| E1 | **Acceso** | Cada persona del local entra con su email y su contraseña. Sin registro público: las cuentas se crean desde la consola del servidor. Una instalación = un local. |
| E2 | **Clientes y mascotas** | Alta, edición, búsqueda e **importación CSV** de clientes (nombre, WhatsApp, consentimiento) y sus mascotas (especie, nombre, peso); baja de una mascota. |
| E3 | **Catálogo de alimentos** | Productos con marca, nombre, tamaño de bolsa, precio y gramos diarios según rango de peso. La tabla se carga a mano o **a partir de una foto de la bolsa, con IA**, con revisión obligatoria. |
| E4 | **Ventas** | Registrar que un cliente se llevó bolsas de un producto, en una fecha, para **una o varias de sus mascotas** (bolsa compartida). |
| E5 | **Fecha de reposición** | Calcular cuándo se termina cada bolsa **por mascota**, arrastrando lo que quedaba de la bolsa anterior, y recalcular cuando cambia el peso, el consumo o una mascota deja la bolsa. |
| E6 | **Avisos del día** | Lista de clientes **con consentimiento** a contactar, botón que abre WhatsApp con el mensaje armado, y registro de "avisado" o "descartado". |
| E7 | **Efecto de los avisos** | Panel que compara el retorno de los avisables contra el **grupo de control de clientes**, con el monto y la ganancia atribuibles (solo con efecto confirmado) y los clientes en riesgo. |
| E8 | **Demanda prevista** | Cuántas bolsas de cada producto se espera que compren los clientes registrados en las próximas 2 semanas. |
| E9 | **Privacidad** | Consentimiento con respaldo, baja de avisos, borrado a pedido, exportación de los datos de un cliente, retención limitada y roles. |

### 5.1 Corte de la entrega del máster

Este PRD define el MVP para un **piloto con datos reales**, que se estima en ≈ 97 horas de trabajo. El proyecto final del máster estima **unas 30 horas**, así que la entrega del máster construye un **corte de ≈ 31 h**, siempre con **datos inventados**: E1 (sin roles), E2 (sin importación CSV ni baja de mascotas), E3 (solo carga manual), E4 y E5 (sin la pregunta de arrastre ni los recálculos fuera de una venta), E6 completo y E7 **simplificado** (tasas por grupo y diferencia marcada como "provisorio", sin intervalo ni plata atribuible). E8, E9 y el resto quedan para antes del piloto: son justamente los que solo importan con datos reales, y el paso a datos reales está bloqueado hasta tenerlos. El detalle por ticket está en [`tickets.md`](tickets.md#corte-del-máster--30-h).

## 6. No-alcance (y por qué)

| Queda fuera | Por qué |
|---|---|
| Pagos online, facturación electrónica y cobro de la suscripción | No ayudan a validar ninguna hipótesis. El local ya cobra y factura con lo que usa hoy. |
| Envío automático por la API oficial de WhatsApp | Tiene costo por mensaje y requiere aprobación de Meta. Primero hay que probar que el aviso funciona ([ADR-0007](adr/0007-avisos-por-link-de-whatsapp.md)). |
| Integración con el punto de venta del local | Eliminaría la doble carga, pero cada sistema es distinto. Si el piloto valida H1 y H3, es lo primero a evaluar. |
| App móvil nativa | Una web que funcione bien en el celular cubre el uso desde el mostrador. |
| Varios locales en una misma instalación (multi-tenant) | No hace falta para validar en un local. El MVP se instala **uno por local** ([ADR-0009](adr/0009-una-instalacion-por-local-sin-registro-publico.md)). |
| Control de stock y vencimientos | Es otro producto. Por eso la épica E8 muestra **demanda prevista**, no un pedido: al número hay que restarle lo que hay en la estantería. |
| Alimento complementario (latas, snacks) y dietas mixtas | El cálculo supone que cada mascota come de **una bolsa principal** a la vez. Si come además otra cosa, el dueño ajusta sus gramos (RF-08). |
| Tablas de alimentación por edad o actividad | La tabla es por peso. Para cachorros, el dueño actualiza el peso en cada compra (RF-06) o ajusta los gramos. |
| Recordatorios de salud (vacunas, antiparasitarios) | Abren otro dominio (calendario sanitario). Candidato a versión 2. |
| Mensajes redactados con IA | Una plantilla fija resuelve lo mismo sin costo y sin mandar datos de clientes a terceros. |
| Otros productos que no son alimento | No tienen un consumo predecible. |
| Portal o login para el cliente final | El cliente recibe el aviso por WhatsApp; no necesita entrar a ningún lado. |
| Catálogo precargado y compartido entre locales | Requiere varios locales. En el MVP, la carga con IA (RF-16) reduce el trabajo inicial. |

## 7. Requisitos funcionales

**Acceso**
- **RF-01** Cada persona del local entra con email y contraseña. **No hay registro público**: las cuentas se crean y se resetean desde la consola del servidor. Todas las cuentas de una instalación ven los datos del mismo local. Hay dos roles: **dueño** (todo) y **empleado** (todo salvo exportar o borrar los datos de clientes, importar CSV y cambiar la configuración).

**Clientes y mascotas**
- **RF-02** El dueño puede crear, editar y buscar clientes por nombre o teléfono. El teléfono se **normaliza** a formato internacional de WhatsApp (por ejemplo `11 15-1234-5678` → `+5491112345678`) y no puede repetirse.
- **RF-03** Cada cliente puede tener una o más mascotas, con especie (perro o gato), nombre y peso en kg. Una mascota se puede **dar de baja** (falleció o ya no compra): deja de contar en sus bolsas y en los avisos.
- **RF-17** Para **registrar** a un cliente hay que informarle y obtener su aceptación del tratamiento de sus datos (para qué se usan, que se alojan fuera de Argentina, sus derechos); si no acepta, no se lo registra y su venta no se carga. Aparte, se registra si **aceptó recibir avisos** por WhatsApp. Las dos aceptaciones guardan **fecha, medio** (mostrador, WhatsApp, formulario) **y versión del texto**. Sin consentimiento de avisos, el cliente se guarda pero **nunca aparece en Avisos del día ni en clientes en riesgo**.
- **RF-18** **Importación CSV** de clientes y mascotas (nombre, teléfono, consentimiento, mascota, especie, peso), con vista previa de errores antes de importar. Solo se importan clientes que aceptaron el tratamiento de sus datos, y las aceptaciones importadas solo valen si el dueño declara tener respaldo.

**Catálogo**
- **RF-04** El dueño puede crear y editar productos: marca, nombre, especie, tamaño de la bolsa y precio de venta.
- **RF-05** Cada producto tiene una tabla de gramos diarios por rango de peso, **sin superposiciones ni huecos**; el último rango puede quedar abierto ("más de 40 kg"). Si la bolsa da un rango de gramos ("90–110 g"), se carga el **mayor** (el aviso llega antes, no tarde).
- **RF-16** Carga asistida de la tabla: el dueño sube una **foto de la tabla de la bolsa**; la IA propone rangos y gramos; el sistema marca los valores dudosos; el dueño **revisa con la foto al lado, corrige y confirma**. Nada se guarda sin confirmación. A la IA solo llega la foto, sin metadatos.

**Ventas y reposición**
- **RF-06** El dueño registra una venta: cliente, producto, cantidad de bolsas, fecha (hoy por defecto) y **una o varias mascotas de ese cliente** (de la especie del producto). En el mismo formulario **confirma o corrige el peso** de cada mascota. El sistema propone el total = bolsas × precio y el dueño lo puede corregir. Se guarda el precio por bolsa y el total, y se muestra el desglose ("2 × $45.900 = $91.800"). Un doble toque en "Registrar" no duplica la venta. La fecha de una venta no puede ser anterior a la última venta o recálculo de esas mascotas (para cargar una venta olvidada, primero se corrige la posterior).
- **RF-07** **Fecha de reposición:** `días = ⌊gramos disponibles ÷ consumo diario total⌋`, contando desde la fecha de la venta, con aritmética entera en gramos. Los gramos disponibles son los de las bolsas nuevas. Si según el cálculo a la bolsa anterior de esas mascotas le quedaba más del 20 %, el formulario pregunta **"¿Le queda alimento de la bolsa anterior?"**: por defecto "No, se le terminó" (no se arrastra nada y se ofrece ajustar el consumo al observado); con "Sí, le queda" se suma lo que quedaba, si era del mismo producto. El consumo diario total es la suma de los gramos de cada mascota (tabla del producto o ajuste manual). Si una mascota no tiene gramos para ese producto, la venta **no se bloquea**: se piden los gramos en el mismo formulario y quedan como ajuste. Al cambiar el peso de una mascota, sus ajustes se borran salvo que el dueño elija mantenerlos.
- **RF-08** El dueño puede ajustar el consumo diario de una mascota **para un producto** (si come más o menos que lo que dice la tabla, o si además come otra cosa); se recalcula la fecha de su bolsa activa desde hoy.
- **RF-19** **Cobertura por mascota:** cuando una venta nueva incluye solo algunas de las mascotas de una bolsa compartida, la bolsa anterior **sigue activa para las demás** y su fecha se recalcula con lo que quedaba. Lo mismo al dar de baja una mascota o al cambiarle el peso.

**Avisos**
- **RF-09** **Avisos del día** lista las bolsas activas de clientes **con consentimiento, sin baja de avisos y fuera del grupo de control**, cuya fecha de reposición cae entre **7 días atrás y 3 días adelante**, sin aviso registrado para su cobertura actual (si después de avisar una de las mascotas deja la bolsa compartida, vuelve a aparecer por la que queda; un cambio de peso o de ajuste no genera un segundo aviso). Primero las vencidas (de la más vieja a la más nueva) y después las próximas.
- **RF-10** Cada fila tiene un botón que abre WhatsApp con el teléfono del cliente y un mensaje armado con la plantilla (cliente, mascotas, producto; un texto si todavía le queda y otro si ya se le terminó). La plantilla incluye cómo pedir no recibir más avisos.
- **RF-11** El dueño marca cada fila como **Avisado** (queda registrado con fecha y hora) o **Descartado**, eligiendo un motivo de una lista fija ("ya no viene", "compra en otro lado", "otro"; sin texto libre); en los dos casos sale de la lista.
- **RF-20** **Grupo de control:** al registrar el primer consentimiento de un cliente, el sistema lo sortea con la probabilidad configurada (50 % en el piloto, 0 % para apagarlo). Los clientes del grupo de control no aparecen en Avisos del día ni en clientes en riesgo. El dueño ve cuántos hay, no cuáles.

**Medición**
- **RF-12** Cada venta guarda su **fecha de medición** (la fecha de reposición calculada al registrarla, que no cambia con recálculos). Una bolsa fue **venta no perdida** si el cliente compra alimento para alguna de esas mascotas después de la venta y **hasta 30 días después de la fecha de medición**, inclusive y en fecha de Argentina (bolsa con fecha el día 10 → cuenta una compra hasta el día 40); y volvió **a tiempo** si fue hasta 7 días después. Se mide igual en los dos grupos.
- **RF-13** El panel **Efecto de los avisos** muestra, para las bolsas cuya fecha de reposición cayó en el período elegido (por defecto, **todo el piloto acumulado**; también un rango de meses) y cuya ventana ya cerró: cantidad de bolsas y tasas de venta no perdida y de retorno a tiempo de cada grupo; **efecto** en puntos con su intervalo del 95 %, el efecto mínimo que paga el producto, y su estado (confirmado, descartado o no concluyente) **solo a partir de la fecha de cierre del piloto** (antes, "provisorio"); **solo si está confirmado**, el **monto atribuible** (efecto × bolsas avisables × precio promedio por bolsa de los retornos) y la **ganancia atribuible** (monto × margen configurado), como rango; avisos enviados y descartados; y la lista de **clientes en riesgo** (bolsa activa que se terminó hace más de 7 días, de clientes con consentimiento, sin baja y fuera del grupo de control). Con menos de 30 clientes con bolsas en algún grupo muestra "todavía no hay datos suficientes". Una bolsa cuya ventana ya cerró no se puede corregir ni borrar, para que los reportes pasados no cambien (sí se recalcula su fecha de reposición, que la medición no usa).
- **RF-14** **Demanda prevista:** por producto, cuántas bolsas se espera que compren los clientes registrados en los próximos **14** días (bolsas activas con reposición en ese plazo o vencidas hace 7 días o menos), aclarando que no descuenta el stock.
- **RF-15** Al dar de alta una mascota se puede cargar su **última compra** (producto, cantidad y fecha aproximada) para calcular su reposición desde el primer día. Esa compra no suma montos ni entra en la medición del efecto (su fecha es aproximada).

**Privacidad**
- **RF-21** El dueño puede registrar la **baja de avisos** de un cliente (por ejemplo, si respondió "BAJA"): deja de aparecer en Avisos del día y en clientes en riesgo, salvo que vuelva a dar consentimiento (un evento nuevo que levanta la baja; el historial se conserva).
- **RF-22** El dueño puede **borrar los datos** de un cliente a su pedido (seudonimización): se borran su nombre, su teléfono, los nombres de sus mascotas y su historial de consentimiento; las ventas quedan solo como números para no alterar los reportes. El sistema recuerda borrar también el chat en el WhatsApp del local.
- **RF-23** El dueño puede **exportar** todos los datos personales de un cliente (JSON: sus datos, mascotas, compras, avisos e historial de aceptaciones) para responder un pedido de acceso. No incluye el grupo de control ni la fecha de medición, que son datos internos del piloto; si eso alcanza para un pedido de acceso es una de las preguntas de la revisión legal (§10).
- **RF-24** **Retención:** los datos de los clientes sin compras en los últimos **24 meses** se borran automáticamente (como en RF-22).
- **RF-25** **Configuración del local** (solo el dueño): margen de ganancia, precio de referencia del producto (para el efecto mínimo que lo paga), fecha de cierre del piloto, porcentaje del grupo de control (y "liberar el grupo de control" al terminar el piloto, que cierra la medición) y texto de consentimiento, que se versiona al cambiarlo.

## 8. Requisitos no funcionales

- **RNF-01** Usable desde el celular en el mostrador: todas las pantallas funcionan en 375 px de ancho, con botones de al menos 44 × 44 px.
- **RNF-02** Registrar una venta de un cliente que ya existe lleva como máximo **4 toques más la cantidad**, y en una prueba con el dueño, en su celular y con la conexión del local, la mediana es menor a 30 segundos.
- **RNF-03 · Privacidad de los clientes del local** ([ADR-0010](adr/0010-privacidad-de-los-clientes-del-local.md)):
  - **Minimización:** del cliente solo se guarda nombre (o apodo), teléfono y consentimiento; de la mascota, especie, nombre y peso. Nada de dirección, documento ni email.
  - **Acceso:** solo las cuentas del local, por HTTPS; sin registro público; límite de intentos de entrada.
  - **Adónde viajan:** se alojan en Fly.io y Neon (São Paulo), como encargados del tratamiento. Al enviar un aviso, el teléfono y el mensaje pasan al **WhatsApp del local** (se recomienda un único número de WhatsApp Business, no los teléfonos personales de los empleados). **Ningún dato de clientes va a la IA** ni a otro servicio. Los logs registran solo la plantilla de la ruta, nunca parámetros, nombres ni teléfonos.
  - **Derechos:** consentimiento con respaldo, baja de avisos, acceso (exportación), supresión (seudonimización, con el alcance declarado en el [ADR-0010](adr/0010-privacidad-de-los-clientes-del-local.md)) y retención de 24 meses (RF-17, RF-21 a RF-24). Los respaldos conservan los datos borrados hasta 7 días.
  - **Responsabilidades del local:** el local es el responsable de la base de datos ante la Ley 25.326 (inscripción ante la AAIP, cartel o texto de consentimiento). El sistema entrega el texto sugerido y un checklist; **antes de usarlo con datos reales se valida con un profesional** (§10).
- **RNF-04** Desplegado en la nube con URL pública; la demo usa **solo datos inventados**. Una instalación arranca en **modo demo**, con un cartel fijo que lo dice; pasar a datos reales es un paso explícito por consola, después de la verificación de privacidad y del checklist legal.
- **RNF-05** Interfaz en español rioplatense, pesos argentinos (ARS), Argentina. Todas las fechas de negocio ("hoy", ventanas) se calculan en `America/Argentina/Buenos_Aires`.
- **RNF-06** La carga con IA es una ayuda, no un requisito: si el servicio falla o no está configurado, la carga manual funciona igual. A la IA solo se le envía la foto de la bolsa, sin metadatos (EXIF ni ubicación).
- **RNF-07** **Respaldo:** restauración de la base a un punto en el tiempo de al menos 7 días, probada una vez antes del piloto. Después de restaurar se vuelven a aplicar los borrados de clientes posteriores a ese punto.

## 9. Métricas de éxito

| Métrica | Cómo se mide | Objetivo del MVP |
|---|---|---|
| **Efecto de los avisos** (H1) | Tasa de venta no perdida de las bolsas avisables − tasa del grupo de control (RF-12, RF-13), con intervalo del 95 % por cliente | **Confirmado** (límite inferior > 0) al cierre de la fase 1 o de la fase 2 |
| **Ganancia atribuible por mes** (H3) | Efecto × bolsas avisables por mes × precio promedio por bolsa × margen del local, solo con efecto confirmado | Su límite inferior es mayor que el precio de referencia (§3.2) |
| **Precisión de la fecha** (H2) | Mediana de \|primera compra posterior − fecha de medición\| en el **grupo de control**, sin cortar en la ventana (hasta 60 días; las que no vuelven se informan aparte) | ≤ 5 días |
| **Uso diario** (H3) | Días del mes con al menos una venta o un aviso registrado | ≥ 20 de 30 |
| **Cobertura del consentimiento** | Clientes con consentimiento vigente ÷ clientes no borrados (se muestra en el panel) | ≥ 80 % (si es menor, el problema está en cómo se pide) |

La tasa **bruta** de los avisados se muestra, pero **no es la métrica de éxito**: un cliente fiel vuelve aunque no se le avise, y por eso se compara contra el control. El retorno **a tiempo** (7 días) es secundario: mide si el aviso adelanta la compra, no si la recupera.

## 10. Supuestos y riesgos

| Supuesto o riesgo | Mitigación |
|---|---|
| El cliente acepta recibir un WhatsApp del local; si no, lo ve como spam. | Solo se avisa con consentimiento con respaldo (RF-17), el mensaje sale del número del local, el dueño envía cada uno a mano y el mensaje dice cómo darse de baja (RF-10, RF-21). |
| Cumplimiento de la Ley 25.326 (consentimiento, inscripción de la base, transferencia a servidores en Brasil). | Minimización y derechos en el producto (RNF-03); el local inscribe la base; **revisión legal antes del piloto con datos reales**. Mientras tanto, solo datos inventados. |
| El grupo de control hace que el dueño **deje de avisar** a la mitad de sus clientes. | Esos clientes reciben lo mismo que hoy (nada); se limita al piloto, el dueño lo acepta antes de empezar y se apaga después (0 %). Es el precio de saber si el producto sirve. |
| El dueño deduce quién está en control (nunca aparece en Avisos) y lo contacta igual. | Compromiso explícito del dueño de no contactarlos por fuera del sistema; limitación declarada en el [ADR-0008](adr/0008-medicion-con-grupo-de-control.md). |
| El dueño no registra las ventas porque ya cobra con otro sistema (doble carga). | Venta en pocos toques (RNF-02), solo las de alimento, y uso diario medido (H3). Si falla, el siguiente paso es integrar el punto de venta (no-alcance). |
| La carga inicial (clientes, mascotas, pesos, tablas) es una barrera de entrada. | Carga progresiva (se cargan a medida que vienen), importación CSV (RF-18), última compra opcional (RF-15) y tabla con foto (RF-16). |
| El dueño no sabe el peso de la mascota. | Se pregunta al cliente o se estima; se confirma en cada venta (RF-06) y el ajuste de gramos corrige el resto (RF-08). |
| El consumo real es distinto al de la tabla y el error se acumula de una compra a otra. | No se arrastra lo que "quedaba" sin que el dueño lo confirme, y cuando la bolsa se terminó antes de lo calculado se ofrece ajustar el consumo al observado (RF-07). |
| Las mascotas comen además otra cosa, o son cachorros que crecen. | Ajuste de gramos por mascota y producto (RF-08) y confirmación del peso en cada venta (RF-06). |
| La IA lee mal la tabla y la fecha sale mal. | Revisión obligatoria con la foto al lado, valores dudosos marcados, y eval con umbral antes de activarla (RF-16, [ADR-0006](adr/0006-ia-solo-para-leer-tablas.md)). |
| Costo de la IA por uso. | Solo se usa al cargar un producto nuevo. |
| Pocos datos en un local chico para un resultado concluyente. | Locales con ≥ 100 clientes habituales, 24 semanas, mitad en control, medición acumulada y tres salidas; lo que se puede y no se puede concluir con un local está escrito antes de empezar (§4). Fase 2 con varios locales combinando resúmenes agregados sin datos personales. |

## 11. Decisiones tomadas

- Nombre: **Reponé a tiempo**. País inicial: **Argentina** (ARS, español rioplatense, WhatsApp).
- Plazos iniciales: aviso desde 3 días antes y hasta 7 días después de la fecha de reposición; venta no perdida si vuelve hasta 30 días después de la fecha de medición (a tiempo, 7); cliente en riesgo a los 7 días; demanda a 14 días.
- **Grupo de control: la mitad de los clientes**, sorteados una vez, durante el piloto; fecha de medición congelada; la métrica de éxito es el **efecto confirmado**, no la tasa bruta, y la plata solo se muestra con efecto confirmado ([ADR-0008](adr/0008-medicion-con-grupo-de-control.md)).
- **Sin registro público**; una instalación por local ([ADR-0009](adr/0009-una-instalacion-por-local-sin-registro-publico.md)).
- **Solo se avisa con consentimiento con respaldo**; borrado por seudonimización con su alcance declarado; retención de 24 meses ([ADR-0010](adr/0010-privacidad-de-los-clientes-del-local.md)).
- Una bolsa puede ser **compartida**; la cobertura se lleva **por mascota** y lo que quedaba de la bolsa anterior solo se arrastra si el dueño confirma que le queda ([ADR-0011](adr/0011-cobertura-por-mascota-y-arrastre.md)).
- La duración se **redondea hacia abajo**, y ante un rango de gramos se toma el mayor: mejor avisar un día antes que un día tarde.
- La tabla de gramos se puede cargar **con IA a partir de una foto**, siempre con revisión humana.
