# Backlog · Reponé a tiempo (MVP)

> Historias de usuario del MVP, derivadas de [`prd.md`](prd.md) (v2.1). Cada historia cuelga de una épica (E1–E9) y cita los requisitos que cubre.
> Los criterios de aceptación están escritos como **reglas de negocio observables** (Given/When/Then), no como detalles técnicos: dicen qué ve o qué pasa, no qué endpoint se llama. Las fechas son **fechas de Argentina**; "día 10" significa una fecha cualquiera y "día 17", siete días después.
> Prioridad MoSCoW: **M** = Must (sin esto no hay MVP), **S** = Should (entra si alcanza el tiempo), **C** = Could.
> Las ⭐ son las tres historias principales que se documentan en el README.

> **Corte del máster (≈ 30 h):** se construyen HU-01 (sin roles), HU-02 (sin baja ni cambio de peso fuera de una venta), HU-03, HU-04, HU-05 (sin la pregunta de arrastre), HU-07 y HU-08 (panel simplificado, sin intervalo ni plata). El resto queda para antes del piloto con datos reales ([`tickets.md`](tickets.md#corte-del-máster--30-h)). Las prioridades de abajo son las del MVP completo.

## Resumen

| ID | Historia | Épica | Prioridad | Requisitos |
|---|---|---|---|---|
| HU-01 | Entrar al sistema | E1 | M | RF-01 |
| HU-02 | Dar de alta y mantener un cliente con sus mascotas | E2, E9 | M | RF-02, RF-03, RF-17, RF-20 |
| HU-03 | Cargar la última compra de una mascota | E2 | M | RF-15 |
| HU-04 | Cargar un producto con su tabla de gramos | E3 | M | RF-04, RF-05 |
| HU-05 ⭐ | Registrar una venta y obtener la fecha de reposición | E4, E5 | M | RF-06, RF-07, RF-19 |
| HU-06 | Ajustar el consumo de una mascota | E5 | M | RF-08, RF-19 |
| HU-07 ⭐ | Ver a quién avisar hoy y mandarle el WhatsApp | E6 | M | RF-09, RF-10, RF-11 |
| HU-08 ⭐ | Ver cuánto me rinden los avisos | E7 | M | RF-12, RF-13, RF-20 |
| HU-09 | Ver la demanda prevista de cada producto | E8 | M | RF-14 |
| HU-12 | Corregir o borrar una venta mal cargada | E4 | M | RF-06, RF-07, RF-19 |
| HU-13 | Respetar los pedidos de privacidad de un cliente | E9 | M | RF-21, RF-22, RF-23, RF-24 |
| HU-15 | Configurar el local | E7, E9 | M | RF-25 |
| HU-10 | Cargar la tabla de gramos con una foto | E3 | S | RF-16 |
| HU-14 | Importar clientes y mascotas desde un CSV | E2 | S | RF-18, RF-17 |
| HU-11 | Editar la plantilla del mensaje de aviso | E6 | C | RF-10 |

---

## HU-01 · Entrar al sistema · E1 · M

**Como** persona que atiende el local
**quiero** entrar con mi email y mi contraseña
**para** que solo la gente del local vea los datos de los clientes.

- **Given** que tengo una cuenta, **When** entro con mi email y mi contraseña, **Then** veo la pantalla de Avisos del día.
- **Given** que pongo una contraseña equivocada, **When** intento entrar, **Then** no entro y el mensaje no dice si el error está en el email o en la contraseña.
- **Given** que no entré, **When** intento abrir cualquier pantalla o pedir cualquier dato, **Then** me lleva a la pantalla de entrada y no recibo ningún dato.
- **Given** alguien sin cuenta, **When** busca cómo registrarse, **Then** no existe pantalla ni endpoint de registro: las cuentas solo se crean desde la consola del servidor.
- **Given** una cuenta desactivada desde la consola, **When** esa persona intenta entrar o usa una sesión abierta, **Then** no entra.
- **Given** 10 intentos fallidos en 15 minutos para el mismo email o desde la misma IP, **When** hay un intento más, **Then** se rechaza por un rato aunque la contraseña sea correcta.
- **Given** una cuenta de empleado, **When** intenta exportar o borrar los datos de un cliente, importar un CSV o cambiar la configuración, **Then** no puede: solo el dueño.
- **Given** que estoy dentro, **When** toco "Salir", **Then** mi sesión deja de valer.

## HU-02 · Dar de alta y mantener un cliente con sus mascotas · E2, E9 · M

**Como** dueño del local
**quiero** cargar a un cliente con su WhatsApp, su consentimiento y sus mascotas
**para** poder asociarle las compras y avisarle solo si quiere.

- **Given** que cargo nombre y teléfono, **When** guardo, **Then** el cliente aparece al buscarlo por nombre o por teléfono.
- **Given** que escribo el teléfono como `11 15-1234-5678` o `+54 9 11 1234 5678`, **When** guardo, **Then** se guarda como `+5491112345678` y antes de guardar veo cómo va a quedar.
- **Given** un número sin `15` ni `9` (`11 2345-6789`), **When** lo cargo, **Then** se me pregunta si es celular; con "sí" se guarda como `+5491123456789` y con "no" se rechaza.
- **Given** un número sin código de área, **When** guardo, **Then** se rechaza pidiendo el celular con código de área.
- **Given** que el teléfono ya pertenece a otro cliente (aunque esté escrito distinto), **When** guardo, **Then** no se crea un duplicado y se me ofrece abrir el existente.
- **Given** el alta de un cliente, **When** veo el formulario, **Then** está el texto vigente para leérselo (para qué se usan sus datos, que se alojan fuera de Argentina, sus derechos y cómo darse de baja de los avisos), una casilla obligatoria "Aceptó el tratamiento de sus datos" y otra, **desmarcada** por defecto, "Aceptó recibir avisos", con el medio (mostrador, WhatsApp, formulario).
- **Given** un cliente que no acepta el tratamiento de sus datos, **When** intento guardarlo, **Then** no se registra (la venta se cobra igual con el sistema del local, sin cargarla acá).
- **Given** que marco las aceptaciones, **When** guardo, **Then** queda registrado quién las cargó, cuándo, por qué medio y con qué versión del texto.
- **Given** el primer consentimiento de un cliente con el grupo de control en 50 %, **When** se guarda, **Then** el cliente queda sorteado una vez y para siempre en el grupo avisable o en el de control, y la pantalla no dice en cuál.
- **Given** un cliente guardado **sin** consentimiento, **When** se le termina el alimento, **Then** nunca aparece en Avisos del día ni en clientes en riesgo, pero sus ventas se registran igual.
- **Given** un cliente, **When** le agrego una mascota con especie, nombre y peso, **Then** queda listada en su ficha.
- **Given** una mascota con peso cero, negativo o vacío, **When** guardo, **Then** se rechaza indicando que el peso es obligatorio y mayor que cero.
- **Given** una mascota que comparte una bolsa con otra, **When** la doy de baja ("falleció" o "ya no compra"), **Then** deja de aparecer en avisos y mensajes, y la fecha de la bolsa compartida se recalcula solo con la otra mascota.
- **Given** una mascota dada de baja por error, **When** la reactivo, **Then** vuelve a poder comprarse para ella; la bolsa que compartía no se vuelve a tocar.

## HU-03 · Cargar la última compra de una mascota · E2 · M

**Como** dueño del local que recién empieza a usar el sistema
**quiero** cargar cuándo fue la última compra de alimento de una mascota
**para** que el sistema pueda avisarme desde el primer día.

- **Given** una mascota nueva, **When** cargo su última compra (producto, cantidad y fecha aproximada), **Then** obtiene una fecha de reposición calculada desde esa fecha.
- **Given** una última compra cargada, **When** miro el panel, **Then** su monto no suma y la bolsa no entra en la medición del efecto (su fecha es aproximada).
- **Given** una mascota nueva, **When** no cargo última compra, **Then** se guarda igual y no aparece en Avisos del día hasta su primera venta.
- **Given** una fecha de última compra futura, **When** guardo, **Then** se rechaza.

## HU-04 · Cargar un producto con su tabla de gramos · E3 · M

**Como** dueño del local
**quiero** cargar cada alimento con el tamaño de bolsa, el precio y la tabla de gramos diarios por peso
**para** que el sistema pueda calcular cuánto le dura a cada mascota.

- **Given** que cargo marca, nombre, especie, kg de la bolsa y precio, **When** guardo, **Then** el producto aparece en el catálogo y se puede vender.
- **Given** una tabla `1–5 kg → 90 g`, `5–10 kg → 150 g`, `10 kg o más → 220 g`, **When** guardo, **Then** cada peso cae en exactamente un rango, y un perro de 45 kg usa 220 g.
- **Given** rangos que se superponen (`1–5` y `4–10`), **When** guardo, **Then** se rechaza indicando qué rangos se pisan.
- **Given** rangos con un hueco (`1–5` y `6–10`), **When** guardo, **Then** se rechaza indicando el hueco (de 5 a 6 kg).
- **Given** que la bolsa dice "90–110 g" para un rango, **When** lo cargo, **Then** el sistema me sugiere 110 g (el mayor: el aviso llega antes, no tarde).

## HU-05 ⭐ · Registrar una venta y obtener la fecha de reposición · E4, E5 · M

**Como** dueño del local
**quiero** registrar en el mostrador qué alimento se llevó un cliente y para qué mascotas
**para** que el sistema calcule cuándo se le va a terminar la bolsa.

- **Given** un perro de 20 kg y un producto de 15 kg cuya tabla dice 300 g para ese peso, **When** registro 1 bolsa para ese perro el día 0, **Then** la fecha de reposición es el día 50.
- **Given** dos perros que comen 250 g y 150 g del mismo producto de 15 kg, **When** registro 1 bolsa para los dos, **Then** la fecha es la venta más 37 días (15.000 ÷ 400, redondeado hacia abajo).
- **Given** la venta del día 0 del primer ejemplo (fecha día 50), **When** el día 35 el cliente compra **otra bolsa del mismo producto** para el mismo perro (según el cálculo le quedaban 4.500 g, un 30 %), **Then** se me pregunta "¿Le queda alimento de la bolsa anterior?" con "No, se le terminó" marcado.
- **Given** esa pregunta, **When** dejo "No, se le terminó", **Then** la nueva fecha es el día 85 (15.000 ÷ 300 = 50 días) y se me ofrece ajustar el consumo del perro a 428 g (15.000 g en 35 días); **And** si elijo "Sí, le queda", se suman los 4.500 g y la fecha es el día 100 (19.500 ÷ 300 = 65 días).
- **Given** una compra anticipada en la que, según el cálculo, quedaba el 20 % o menos, **When** registro la venta, **Then** no se pregunta nada y no se arrastra nada.
- **Given** la bolsa compartida del segundo ejemplo vendida el día 0, **When** el día 10 registro una bolsa de **otro producto solo para el perro de 250 g**, **Then** la bolsa compartida **sigue activa para el otro perro** y su fecha pasa al día 83 (le quedaban 11.000 g ÷ 150 g = 73 días).
- **Given** una mascota cuya última venta fue el día 20, **When** intento registrar una venta para ella con fecha del día 18, **Then** se rechaza indicando que primero hay que corregir la venta del día 20; **And** si esa venta ya no se puede corregir (medición cerrada), se me sugiere cargar la olvidada con la fecha de hoy.
- **Given** la venta, **When** elijo las mascotas, **Then** veo el peso de cada una y lo puedo corregir en el mismo formulario; el cálculo usa el peso corregido.
- **Given** una mascota cuyo peso no cae en ningún rango del producto y sin ajuste, **When** registro la venta, **Then** no se bloquea: se me piden los gramos diarios de esa mascota y quedan guardados como su ajuste para ese producto.
- **Given** un producto para gatos, **When** intento asignarlo a un perro, **Then** se rechaza: solo se pueden elegir mascotas de la especie del producto.
- **Given** una venta sin ninguna mascota elegida, **When** guardo, **Then** se rechaza.
- **Given** un producto de $45.900 la bolsa, **When** cargo 2 bolsas, **Then** veo el total propuesto con su desglose: "2 × $45.900 = $91.800".
- **Given** el total propuesto, **When** no lo cambio y guardo, **Then** la venta queda con total $91.800; **And** si lo corrijo a $88.000, queda con $88.000 y se sigue viendo el precio por bolsa de $45.900.
- **Given** que toco "Registrar" dos veces seguidas, **When** se procesa, **Then** queda una sola venta.
- **Given** dos personas que registran al mismo tiempo una venta para la misma mascota, **When** se guardan, **Then** la mascota termina con una sola bolsa activa.
- **Given** un cliente que ya existe, **When** registro una venta de una bolsa para una mascota, **Then** lo hago con como máximo 4 toques más la cantidad (RNF-02).

## HU-06 · Ajustar el consumo de una mascota · E5 · M

**Como** dueño del local
**quiero** corregir cuánto come una mascota de un alimento en particular
**para** que el aviso llegue a tiempo aunque coma más o menos de lo que dice la bolsa.

- **Given** un perro cuya tabla dice 300 g, con una bolsa de 15 kg comprada el día 0 (fecha día 50), **When** el día 20 ajusto su consumo a 400 g, **Then** la fecha pasa al día 42 (le quedaban 9.000 g ÷ 400 = 22 días).
- **Given** un ajuste de 400 g para el producto A, **When** le vendo el producto B, **Then** se usa la tabla de B, no el ajuste de A.
- **Given** un consumo ajustado, **When** registro una venta nueva del mismo producto para esa mascota, **Then** se usa el ajuste y no la tabla.
- **Given** un perro de 20 kg (300 g) con la misma bolsa, **When** el día 20 le cambio el peso a 30 kg (400 g en la tabla), **Then** la fecha se recalcula igual que con el ajuste: día 42.
- **Given** un cachorro con un ajuste de 150 g, **When** le cambio el peso, **Then** se me pregunta si mantengo el ajuste; por defecto se borra y se usa la tabla para el peso nuevo.
- **Given** un ajuste de consumo, **When** lo borro, **Then** la mascota vuelve a usar el valor de la tabla y la fecha se recalcula desde hoy.
- **Given** cualquier recálculo, **When** miro el panel, **Then** la fecha con la que se mide el efecto de esa bolsa no cambió.

## HU-07 ⭐ · Ver a quién avisar hoy y mandarle el WhatsApp · E6 · M

**Como** dueño del local
**quiero** ver cada día la lista de clientes a los que se les está por terminar el alimento, y avisarles con un toque
**para** que vuelvan a comprarme a mí antes de comprar en otro lado.

- **Given** una bolsa cuya fecha de reposición cae dentro de los próximos 3 días, de un cliente con consentimiento, **When** abro Avisos del día, **Then** aparece en la lista.
- **Given** una bolsa cuya fecha pasó hace 7 días o menos y el cliente no volvió, **When** abro Avisos del día, **Then** aparece, antes que las que todavía no vencieron.
- **Given** una bolsa cuya fecha pasó hace **8 días o más**, **When** abro Avisos del día, **Then** ya no aparece: pasa a "clientes en riesgo" del panel.
- **Given** una bolsa cuya fecha cae dentro de 4 días o más, **When** abro Avisos del día, **Then** no aparece.
- **Given** una bolsa de un cliente sin consentimiento, con baja de avisos o con sus datos borrados, **When** abro Avisos del día, **Then** no aparece.
- **Given** un cliente del grupo de control, **When** abro Avisos del día, **Then** sus bolsas no aparecen, y arriba veo "N clientes en el grupo de control" sin saber cuáles.
- **Given** una bolsa de Ana para Toby y Luna que **todavía no venció**, **When** toco WhatsApp, **Then** se abre una conversación con su teléfono y el mensaje "Hola Ana, a Toby y Luna les queda poco {producto}. ¿Te reservo una bolsa? Si no querés recibir más avisos, respondé BAJA."
- **Given** una bolsa que **ya venció**, **When** toco WhatsApp, **Then** el mensaje no dice "les queda poco" sino que pregunta cómo vienen con el alimento y ofrece reservar una bolsa, con el mismo pie de baja.
- **Given** que mandé el aviso, **When** toco "Avisado", **Then** sale de la lista y queda registrado con la fecha argentina (un aviso marcado a las 22:30 del día 9 queda como del día 9).
- **Given** un cliente que ya no viene, **When** toco "Descartar", **Then** elijo un motivo de una lista fija ("ya no viene", "compra en otro lado", "otro"), sin escribir texto, y sale de la lista sin contar como avisado.
- **Given** una bolsa compartida por Toby y Luna ya avisada, **When** después se vende otra bolsa solo para Toby y la bolsa queda para Luna con otra fecha, **Then** vuelve a aparecer en Avisos cuando le toque, nombrando solo a Luna.
- **Given** una bolsa ya avisada, **When** cambio el peso o el ajuste de su mascota y la fecha se mueve, **Then** no vuelve a aparecer en Avisos (no se manda un segundo WhatsApp).
- **Given** una bolsa que no está en la lista (de control, vencida hace más de 7 días o ya resuelta para esa fecha), **When** alguien intenta registrarle un aviso, **Then** se rechaza.
- **Given** un cliente que ya volvió a comprar para esas mascotas, **When** abro Avisos del día, **Then** esa bolsa vieja ya no aparece.

## HU-08 ⭐ · Ver cuánto me rinden los avisos · E7 · M

**Como** dueño del local
**quiero** ver cuántas ventas **de más** me trajeron los avisos y cuánta plata significan
**para** saber si avisar vale la pena y si el sistema se paga solo.

- **Given** una bolsa con fecha de medición el día 10, **When** el cliente compra alimento para alguna de esas mascotas (después de la venta) el día 40 o antes, **Then** esa bolsa fue **venta no perdida**; **And** si compra el día 17 o antes, además volvió **a tiempo**; **And** si compra recién el día 41, no cuenta.
- **Given** una bolsa con fecha de medición el día 10 que después se recalculó al día 15, **When** se mide, **Then** se usa el día 10.
- **Given** dos bolsas iguales, una de un cliente avisable y otra de un cliente del grupo de control, **When** los dos compran el día 12, **Then** las dos cuentan: la regla es la misma para los dos grupos.
- **Given** una bolsa avisable que el dueño descartó o se olvidó de avisar, o cuya mascota después falleció, **When** miro el panel, **Then** igual cuenta en el grupo de avisables (se mide la intención de avisar).
- **Given** un cliente que dio su consentimiento el día 20, **When** se mide una bolsa suya con fecha de medición el día 15, **Then** esa bolsa no entra (cuando se podía avisar, no había consentimiento).
- **Given** un período con 120 bolsas avisables (90 no perdidas, 75 %) y 90 de control (54, 60 %), **When** miro el panel, **Then** veo un efecto de **+15 puntos** con su intervalo del 95 %.
- **Given** una fecha antes del cierre del piloto, **When** miro el panel, **Then** veo el estimado y su intervalo marcados como **"provisorio"**, sin estado y sin plata.
- **Given** la fecha de cierre ya pasada y un intervalo de **+1 a +29** puntos, **When** miro el panel, **Then** el efecto figura **confirmado** y veo las ventas extra, el monto atribuible y la ganancia atribuible como rango: con precio promedio de $45.000 por bolsa y margen del 25 %, monto entre $54.000 y $1.566.000 (estimado $810.000) y ganancia entre $13.500 y $391.500.
- **Given** la fecha de cierre ya pasada y un intervalo de **−2 a +32** puntos, **When** miro el panel, **Then** el efecto figura **no concluyente** y en lugar de plata dice "todavía no se puede atribuir plata a los avisos".
- **Given** 100 bolsas avisables por mes, $45.000 por bolsa, margen del 25 % y precio de referencia de $20.000, **When** miro el panel, **Then** veo que el efecto mínimo que paga el producto es de **2 puntos**; **And** con un intervalo de **−12 a +1** puntos al cierre, el efecto figura **descartado**, sin plata.
- **Given** menos de 30 clientes con bolsas en algún grupo, **When** miro el panel, **Then** veo "todavía no hay datos suficientes"; la tasa bruta se ve igual, marcada como "no comparable".
- **Given** el panel sin elegir período, **When** lo abro, **Then** veo todo el piloto acumulado, y cuántas bolsas todavía no cerraron su ventana de 30 días.
- **Given** una bolsa activa de un cliente avisable cuya fecha pasó hace más de 7 días, **When** miro el panel, **Then** el cliente aparece en "clientes en riesgo"; **And** los clientes sin consentimiento, con baja o del grupo de control no aparecen ahí.

## HU-09 · Ver la demanda prevista de cada producto · E8 · M

**Como** dueño del local
**quiero** ver cuántas bolsas de cada producto me van a pedir mis clientes registrados en las próximas dos semanas
**para** tenerlo en cuenta al hacerle el pedido al proveedor.

- **Given** 3 bolsas activas de un mismo producto cuyas fechas de reposición caen en los próximos 14 días, **When** abro Demanda prevista, **Then** ese producto muestra 3 bolsas.
- **Given** una bolsa activa vencida hace 7 días o menos, **When** abro Demanda prevista, **Then** suma; **And** si venció hace más de 7 días, no suma.
- **Given** una bolsa cuya fecha cae dentro de 15 días o más, o una bolsa ya reemplazada por una compra nueva, **When** abro Demanda prevista, **Then** no suma.
- **Given** la pantalla, **When** la abro, **Then** dice que es la demanda de los clientes registrados (incluidos los del grupo de control) y que no descuenta lo que hay en la estantería.

## HU-12 · Corregir o borrar una venta mal cargada · E4 · M

**Como** dueño del local
**quiero** corregir o borrar una venta que cargué mal
**para** que los avisos, el panel y la demanda prevista no se basen en un error.

- **Given** la última venta de una mascota, cargada con el producto o la cantidad equivocada, **When** la corrijo, **Then** su fecha de reposición se recalcula con los datos nuevos; **And** su fecha de medición también, solo si la bolsa todavía no entró en la ventana de aviso (después queda fija, para no sesgar la medición).
- **Given** una venta asignada a la mascota equivocada, **When** cambio las mascotas, **Then** la fecha se recalcula con el consumo de las mascotas nuevas; **And** solo puedo elegir mascotas de ese cliente y de la especie del producto.
- **Given** una venta que había reemplazado total o parcialmente a una bolsa anterior, **When** la borro, **Then** la bolsa anterior vuelve exactamente al estado que tenía antes y reaparece en los avisos si corresponde.
- **Given** una venta que no es la última de alguna de sus mascotas, o después de la cual hubo un cambio de peso o de ajuste, **When** intento corregirla o borrarla, **Then** se rechaza indicando qué venta o cambio posterior hay que deshacer primero.
- **Given** una venta cuya ventana de medición ya cerró (30 días después de su fecha de medición), **When** intento corregirla o borrarla, **Then** se rechaza: los reportes pasados no cambian.
- **Given** una venta cargada por error, **When** la borro, **Then** deja de aparecer en Avisos del día, en la demanda prevista y en el panel.
- **Given** que toco borrar, **When** el sistema me pide confirmación y cancelo, **Then** la venta no se borra.

## HU-13 · Respetar los pedidos de privacidad de un cliente · E9 · M

**Como** dueño del local
**quiero** registrar cuando un cliente no quiere más avisos, darle sus datos o borrarlos
**para** cumplir con lo que me pide y con la ley de datos personales sin trabajo extra.

- **Given** un cliente que respondió "BAJA", **When** registro la baja de avisos en su ficha, **Then** no vuelve a aparecer en Avisos del día ni en clientes en riesgo, aunque se le termine el alimento.
- **Given** un cliente con baja, **When** vuelve a dar su consentimiento y lo registro con su medio, **Then** vuelve a poder aparecer en los avisos y en su ficha se ve el historial (alta, baja, nueva alta).
- **Given** un cliente que pide sus datos, **When** el dueño toca "Exportar datos", **Then** descarga un archivo con sus datos, sus mascotas, sus compras, los avisos que recibió y su historial de consentimiento.
- **Given** un cliente que pide que lo borren, **When** el dueño confirma "Borrar datos", **Then** su nombre, su teléfono, los nombres de sus mascotas y su historial de consentimiento desaparecen; **And** los totales del panel no cambian; **And** el sistema le recuerda borrar el chat de ese cliente en el WhatsApp del local.
- **Given** un cliente con los datos borrados, **When** busco por su nombre o su teléfono, **Then** no aparece.
- **Given** un cliente sin compras desde hace más de 24 meses, **When** corre el proceso diario de retención, **Then** sus datos quedan borrados igual que a pedido.
- **Given** cualquier error o log del sistema, incluida una búsqueda por teléfono, **When** lo reviso, **Then** no contiene nombres ni teléfonos de clientes.

## HU-15 · Configurar el local · E7, E9 · M

**Como** dueño del local
**quiero** fijar el margen de mi negocio, el grupo de control y el texto de consentimiento
**para** que la ganancia atribuible sea la mía y poder apagar el grupo de control al terminar el piloto.

- **Given** la configuración, **When** pongo el margen en 30 %, **Then** la ganancia atribuible del panel se calcula con 30 %.
- **Given** el inicio del piloto, **When** cargo la fecha de cierre y el precio de referencia, **Then** quedan fijos: la fecha de cierre no se puede adelantar una vez que empezó la medición.
- **Given** el piloto terminado, **When** pongo el grupo de control en 0 %, **Then** los clientes que den su primer consentimiento desde ahora quedan todos avisables.
- **Given** el piloto terminado, **When** confirmo "liberar el grupo de control", **Then** los clientes que estaban en control pasan a aparecer en Avisos del día; **And** el reporte del piloto no cambia: sigue mostrando los dos grupos, con las bolsas cuya ventana ya había cerrado ese día.
- **Given** que todavía no llegó la fecha de cierre del piloto, **When** intento liberar el grupo de control, **Then** se rechaza.
- **Given** una instalación nueva, **When** abro cualquier pantalla, **Then** veo un cartel fijo "Modo demo: no cargues datos de clientes reales", que desaparece recién cuando se activa por consola el paso a datos reales.
- **Given** que el proceso de retención no corrió en los últimos 2 días, **When** abro la configuración, **Then** veo un aviso.
- **Given** un texto de consentimiento nuevo, **When** lo guardo, **Then** queda con una versión nueva, y los consentimientos siguientes se registran con esa versión.
- **Given** un empleado, **When** intenta abrir la configuración, **Then** no puede.

## HU-10 · Cargar la tabla de gramos con una foto · E3 · S

**Como** dueño del local con muchos productos para cargar
**quiero** sacarle una foto a la tabla de alimentación de la bolsa y que el sistema la complete
**para** no tener que tipear cada rango a mano.

- **Given** una foto legible de la tabla de la bolsa, **When** la subo, **Then** veo la tabla propuesta **al lado de la foto**, sin guardar todavía.
- **Given** la foto tomada con el celular, **When** se sube, **Then** sale sin metadatos (sin ubicación) y achicada; al servicio de IA no llega nada más que esa imagen. El servidor la vuelve a codificar antes de enviarla, así que tampoco llegan metadatos si el pedido no sale de la pantalla.
- **Given** una tabla con un rango de gramos ("90–110 g"), una fila de baja confianza, un hueco entre rangos o un valor implausible (por ejemplo, 500 g para un perro de 5 kg), **When** veo la propuesta, **Then** esos valores aparecen marcados y "Confirmar" no se habilita hasta que los reviso.
- **Given** una tabla en tazas, en libras o sin rangos de peso, **When** la subo, **Then** se me avisa que no se puede leer en gramos por peso y puedo cargarla a mano.
- **Given** una tabla con varias columnas (por edad o actividad), **When** veo la propuesta, **Then** se indica qué columna se usó ("adulto, actividad normal") y la puedo cambiar.
- **Given** una tabla propuesta, **When** corrijo un valor y confirmo, **Then** se guarda con mi corrección y el producto queda marcado como "tabla leída con IA".
- **Given** una tabla propuesta, **When** cancelo, **Then** no se guarda nada.
- **Given** que el servicio de IA no responde en 30 segundos o no está configurado, **When** intento usar la foto, **Then** se me avisa y la carga manual sigue disponible.

## HU-14 · Importar clientes y mascotas desde un CSV · E2 · S

**Como** dueño del local que ya tiene a sus clientes en una planilla
**quiero** importarlos de una vez
**para** no cargarlos uno por uno al empezar.

- **Given** un CSV con las columnas `nombre, telefono, acepto_datos, acepto_avisos, mascota, especie, peso_kg` (una fila por mascota), **When** lo subo, **Then** veo una vista previa con cuántos clientes y mascotas se van a crear y qué filas tienen errores, sin guardar todavía.
- **Given** filas con teléfono inválido, especie desconocida o peso no positivo, **When** veo la vista previa, **Then** cada una indica su error y se pueden excluir; el resto se importa.
- **Given** un teléfono que ya existe en el sistema, **When** importo, **Then** no se duplica el cliente: se le agregan las mascotas nuevas.
- **Given** filas con `acepto_datos` distinto de "sí", **When** veo la vista previa, **Then** quedan excluidas: no se registra a nadie que no haya aceptado el tratamiento de sus datos.
- **Given** filas con `acepto_datos = sí` y `acepto_avisos = sí`, **When** importo, **Then** se registran las aceptaciones solo si marco "Tengo respaldo de estas aceptaciones"; se guardan con medio "importado" y la versión vigente del texto.
- **Given** una fila con `acepto_avisos` vacío o distinto de "sí", **When** importo, **Then** el cliente queda **sin** consentimiento.
- **Given** un archivo que ya importé, **When** lo importo de nuevo, **Then** no se duplican clientes ni mascotas (mismo teléfono; mismo nombre y especie de mascota).
- **Given** filas con error que no excluí, **When** confirmo la importación, **Then** no se guarda nada y veo los errores.
- **Given** el archivo subido, **When** termina la importación, **Then** el archivo no queda guardado en el servidor.

## HU-11 · Editar la plantilla del mensaje de aviso · E6 · C

**Como** dueño del local
**quiero** cambiar el texto del mensaje de WhatsApp
**para** que suene como hablo yo con mis clientes.

- **Given** una plantilla con los marcadores de cliente, mascotas y producto, **When** la guardo, **Then** los avisos siguientes usan el texto nuevo con esos datos reemplazados.
- **Given** una plantilla vacía o sin el pie de baja ("respondé BAJA"), **When** guardo, **Then** se rechaza.
