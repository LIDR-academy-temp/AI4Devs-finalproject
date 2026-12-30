# Spec Delta

## Purpose

Permite al buceador registrar sus inmersiones con sus datos, consultarlas, corregirlas y eliminarlas, y garantiza que nadie más pueda modificarlas ni ver las privadas.

## ADDED Requirements

### Requirement: Crear una inmersión
Un buceador con sesión SHALL poder crear una inmersión suya con título, ubicación, país, fecha, duración, profundidad máxima, tipo de gas y visibilidad, y opcionalmente hora, centro de buceo, compañero y notas (RF-10, RF-12, HU-13). Tras guardarla SHALL ver su ficha. Dos inmersiones con los mismos datos MUST admitirse.

#### Scenario: Creación correcta
- **GIVEN** un buceador con sesión
- **WHEN** rellena todos los campos obligatorios y guarda
- **THEN** se crea una inmersión suya con esos datos y ve su ficha

#### Scenario: Solo lo obligatorio
- **WHEN** un buceador guarda con los obligatorios completos y ningún opcional
- **THEN** la inmersión se crea

#### Scenario: Inmersiones parecidas
- **GIVEN** un buceador con una inmersión guardada
- **WHEN** crea otra con el mismo título, fecha y lugar
- **THEN** se admite

### Requirement: Formulario nuevo vacío
Al abrir una inmersión nueva, todos los campos obligatorios MUST estar vacíos, sin tipo de gas elegido, salvo la visibilidad, que SHALL venir como pública aunque la anterior se guardara como privada. El formulario SHALL indicar qué campos son obligatorios, también a los lectores de pantalla (HU-13 CA-4, HU-14 CA-8, HU-19 CA-3, HU-25 CA-1, CA-6).

#### Scenario: Valores iniciales
- **GIVEN** un buceador que guardó su última inmersión como privada
- **WHEN** abre una inmersión nueva
- **THEN** la fecha, el tipo de gas y el resto de los obligatorios están vacíos y la visibilidad es pública

#### Scenario: Campos obligatorios identificables
- **WHEN** un buceador abre el formulario sin haber intentado guardar
- **THEN** distingue qué campos son obligatorios, también con un lector de pantalla

### Requirement: Campos obligatorios
El sistema MUST NOT guardar una inmersión a la que le falte un campo obligatorio. Un texto solo con espacios cuenta como vacío. Se SHALL indicar a la vez todos los que faltan, cada aviso junto a su campo, anunciado a los lectores de pantalla y llevando el foco al primero, y MUST conservarse todo lo escrito (RF-11, HU-14).

#### Scenario: Falta un campo
- **WHEN** un buceador intenta guardar sin profundidad máxima
- **THEN** la inmersión no se guarda y se indica que falta la profundidad

#### Scenario: Faltan varios
- **WHEN** un buceador intenta guardar sin título, sin ubicación y sin tipo de gas
- **THEN** se indican los tres a la vez, el foco va al primero y lo escrito se conserva

#### Scenario: Título solo con espacios
- **WHEN** un buceador intenta guardar con un título de solo espacios
- **THEN** el título se considera sin rellenar

#### Scenario: Comprobación en el servidor
- **WHEN** llega al servidor una inmersión con un campo obligatorio vacío o un valor no válido
- **THEN** el servidor la rechaza indicando qué campos fallan

### Requirement: Fecha y hora válidas
La fecha MUST estar entre el 1 de enero de 1900 y el día de hoy según el dispositivo del buceador. Si la fecha es la de hoy, la hora, cuando se indique, MUST NOT ser posterior a la del dispositivo (RF-22, HU-15).

#### Scenario: Fecha futura
- **WHEN** un buceador indica una fecha posterior a hoy
- **THEN** no se guarda y se explica que la fecha no puede ser futura

#### Scenario: Fecha de hoy en otra zona horaria
- **GIVEN** un buceador de viaje con el dispositivo en una zona horaria en la que ya es el día siguiente que en el servidor
- **WHEN** indica la fecha de hoy de su dispositivo
- **THEN** se admite

#### Scenario: Hora futura
- **GIVEN** una inmersión con fecha de hoy
- **WHEN** se indica una hora que todavía no ha llegado en el dispositivo
- **THEN** no se guarda y se pide corregirla

#### Scenario: Fecha antigua
- **WHEN** un buceador indica el 1 de enero de 1900
- **THEN** se admite

#### Scenario: Fecha demasiado antigua
- **WHEN** un buceador indica el 31 de diciembre de 1899
- **THEN** no se guarda y se le pide que revise la fecha

### Requirement: Duración y profundidad válidas
La duración SHALL indicarse en minutos enteros, de 1 a 1.440. La profundidad máxima SHALL indicarse en metros, mayor que 0 y hasta 350, con un decimal como máximo, admitiendo coma o punto como separador. Formulario y ficha SHALL mostrar las unidades (RF-22, HU-15).

#### Scenario: Cero o negativo
- **WHEN** un buceador indica una duración o una profundidad de 0 o negativa
- **THEN** no se guarda y se explica que debe ser mayor que 0

#### Scenario: Valores imposibles
- **WHEN** un buceador indica 351 metros o 1.441 minutos
- **THEN** no se guarda y se le pide que revise el dato

#### Scenario: Límites
- **WHEN** un buceador indica 350 metros y 1.440 minutos
- **THEN** se admite

#### Scenario: Decimales en la profundidad
- **WHEN** un buceador escribe «18,5» o «18.5» de profundidad
- **THEN** se admite como 18,5 metros

#### Scenario: Más de un decimal o decimales en la duración
- **WHEN** un buceador escribe «18,55» de profundidad o «45,5» de duración
- **THEN** no se guarda y se le explica que la profundidad admite un decimal y la duración minutos enteros

#### Scenario: No es un número
- **WHEN** un buceador escribe algo que no es un número en la duración o en la profundidad
- **THEN** no se guarda y se le pide un número

#### Scenario: Unidades a la vista
- **WHEN** un buceador ve la duración y la profundidad en el formulario o en la ficha
- **THEN** se indican en minutos y en metros

### Requirement: Tipo de gas
El buceador SHALL elegir un único tipo de gas entre Aire, Nitrox y Trimix. Con Aire MUST NOT pedirse porcentajes (RF-15, HU-19).

#### Scenario: Elección
- **WHEN** un buceador elige el gas
- **THEN** puede elegir uno entre Aire, Nitrox y Trimix

#### Scenario: Aire
- **WHEN** un buceador elige Aire
- **THEN** no se le piden porcentajes

### Requirement: Porcentajes de la mezcla
Con Nitrox SHALL poder indicarse el % de oxígeno, de 22 a 100. Con Trimix, el % de oxígeno y el de helio, cada uno de 1 a 100 y con una suma de 100 como máximo. Todos son opcionales y enteros. La ficha MUST NOT mostrar porcentajes que no se hayan indicado (RF-15, RF-22, HU-20).

#### Scenario: Opcionales
- **WHEN** se guarda una inmersión con Nitrox sin porcentaje, o con Trimix y solo el oxígeno
- **THEN** se admite

#### Scenario: Fuera de rango
- **WHEN** un buceador indica un porcentaje de 0 o de 101
- **THEN** no se guarda y se explica el rango

#### Scenario: Mínimo en Nitrox
- **WHEN** un buceador elige Nitrox e indica un 21 % de oxígeno
- **THEN** no se guarda y se explica que en Nitrox va de 22 a 100

#### Scenario: Suma excesiva y suma exacta
- **WHEN** en una mezcla Trimix el oxígeno y el helio suman 101, o suman 100
- **THEN** con 101 no se guarda y se explica el motivo; con 100 se admite

#### Scenario: Sin decimales
- **WHEN** un buceador escribe un porcentaje con decimales
- **THEN** se le pide un número entero

#### Scenario: Sin dato, sin valor
- **GIVEN** una inmersión con Nitrox sin porcentaje
- **WHEN** se abre la ficha
- **THEN** no se muestra ningún porcentaje supuesto

### Requirement: Cambio de tipo de gas
Al cambiar el tipo de gas, el formulario SHALL conservar solo los porcentajes válidos para el nuevo: de Trimix a Nitrox, el oxígeno si es de 22 o más y nunca el helio; a Aire, ninguno; de Nitrox a Trimix, el oxígeno (HU-20 CA-8).

#### Scenario: De Trimix a Nitrox
- **GIVEN** una mezcla Trimix con 21 % de oxígeno y 35 % de helio
- **WHEN** se cambia a Nitrox
- **THEN** no se conserva ningún porcentaje

#### Scenario: De Trimix a Nitrox con oxígeno válido
- **GIVEN** una mezcla Trimix con 30 % de oxígeno y 20 % de helio
- **WHEN** se cambia a Nitrox
- **THEN** se conserva el 30 % de oxígeno y se descarta el helio

#### Scenario: A Aire
- **GIVEN** una mezcla Nitrox con 32 % de oxígeno
- **WHEN** se cambia a Aire
- **THEN** no se conserva ningún porcentaje

### Requirement: Datos opcionales
La hora, el centro de buceo, el compañero y las notas SHALL guardarse tal como se escriben, como texto libre sin vincularse a usuarios ni centros: hasta 100 caracteres el centro y el compañero, y hasta 2.000 las notas. Al superar el máximo se SHALL avisar sin recortar. Vaciar un opcional al editar MUST borrarlo (RF-12, HU-21).

#### Scenario: Añadirlos
- **WHEN** un buceador indica hora, centro, «Ana y Marc» como compañeros y notas, y guarda
- **THEN** se guardan con la inmersión tal como los escribió

#### Scenario: Longitud máxima
- **WHEN** un buceador supera 100 caracteres en el centro o en el compañero, o 2.000 en las notas
- **THEN** se le avisa del máximo, no se recorta el texto y no se guarda hasta corregirlo

#### Scenario: Borrarlos después
- **GIVEN** una inmersión con centro de buceo
- **WHEN** el buceador lo vacía y guarda
- **THEN** el centro deja de mostrarse

#### Scenario: Título demasiado largo
- **WHEN** un buceador escribe un título de más de 100 caracteres
- **THEN** se le avisa del máximo y no se recorta sin que lo sepa

### Requirement: Visibilidad
Cada inmersión SHALL ser pública o privada. El formulario SHALL mostrar la visibilidad elegida y explicar que pública significa visible para los demás usuarios. Una privada MUST ser accesible solo para su autor, tampoco para un administrador. Cambiarla al editar MUST NOT pedir confirmación aparte (RF-18, RF-19, RNF-6, HU-25, HU-27 CA-6).

#### Scenario: Pública por defecto
- **WHEN** un buceador crea una inmersión sin tocar la visibilidad
- **THEN** la inmersión es pública

#### Scenario: Privada
- **WHEN** un buceador marca una inmersión como privada y guarda
- **THEN** la inmersión es privada

#### Scenario: Saber qué se elige
- **WHEN** un buceador va a guardar
- **THEN** ve qué visibilidad tiene y que pública significa visible para otros usuarios

#### Scenario: Cambiar al editar
- **WHEN** un buceador cambia la visibilidad de una inmersión guardada y guarda
- **THEN** el cambio se aplica sin una confirmación aparte

### Requirement: Ficha de la inmersión para su autor
El autor SHALL ver la ficha de cada inmersión suya, con todos los datos rellenados y el país, sin huecos para los opcionales vacíos, las notas como texto con sus saltos de línea y sin traducir, y las opciones de editar y eliminar (HU-13 CA-5, HU-21 CA-3, CA-8, CA-9).

#### Scenario: Opcionales vacíos
- **GIVEN** una inmersión sin compañero ni notas
- **WHEN** su autor abre la ficha
- **THEN** solo se muestran los datos rellenados

#### Scenario: Notas como se escribieron
- **GIVEN** unas notas con varios párrafos, un enlace y símbolos como «<b>»
- **WHEN** se abre la ficha
- **THEN** se ven como texto, con sus saltos de línea, sin interpretar el enlace ni los símbolos como código y sin traducir

### Requirement: Guardado fiable
Guardar varias veces seguidas MUST crear una sola inmersión. Si el guardado falla, SHALL avisarse y MUST conservarse lo escrito en pantalla para reintentarlo, y una inmersión que se editaba MUST quedar en su versión anterior (HU-13 CA-6, CA-7, HU-26 CA-5).

#### Scenario: Guardar dos veces
- **WHEN** un buceador pulsa guardar varias veces seguidas con el formulario completo
- **THEN** se crea una sola inmersión

#### Scenario: Sin conexión
- **WHEN** un buceador sin conexión intenta guardar
- **THEN** se le avisa de que no se ha guardado y lo escrito sigue en pantalla para reintentarlo

### Requirement: Salir con cambios sin guardar
Si el buceador intenta salir del formulario o cancelar con cambios sin guardar, el sistema SHALL pedir confirmación. Si sale, MUST NOT guardarse ninguna inmersión, ni cambio, ni borrador (HU-13 CA-8, HU-26 CA-4).

#### Scenario: Salir de una nueva
- **GIVEN** un buceador con datos escritos en una inmersión nueva
- **WHEN** intenta salir y lo confirma
- **THEN** no se guarda ninguna inmersión ni borrador

#### Scenario: Cancelar una edición
- **GIVEN** un buceador con cambios sin guardar en una inmersión existente
- **WHEN** cancela y lo confirma
- **THEN** la inmersión queda como estaba

### Requirement: Editar una inmersión
El autor SHALL poder editar cualquier dato de sus inmersiones con las mismas reglas que al crearlas. El formulario SHALL abrirse con los datos actuales. Si se guarda la misma inmersión desde dos dispositivos, MUST quedar lo último guardado. Si se eliminó mientras se editaba, SHALL avisarse de que ya no existe y MUST NOT volver a crearse (RF-19, HU-26).

#### Scenario: Editar cualquier dato
- **GIVEN** un buceador con una inmersión suya
- **WHEN** abre la edición, cambia cualquier dato y guarda
- **THEN** el formulario mostraba los datos actuales y la inmersión queda con los nuevos

#### Scenario: Mismas reglas
- **WHEN** un buceador editando vacía un campo obligatorio o pone un dato no válido
- **THEN** no se guarda y se indica el problema

#### Scenario: Dos dispositivos
- **GIVEN** la misma inmersión abierta para editar en dos dispositivos
- **WHEN** se guarda en uno y después en el otro
- **THEN** queda lo guardado en último lugar

#### Scenario: Ya eliminada
- **GIVEN** una inmersión eliminada desde otro dispositivo mientras se editaba
- **WHEN** se intenta guardar
- **THEN** se avisa de que ya no existe y no vuelve a crearse

### Requirement: Eliminar una inmersión
El autor SHALL poder eliminar sus inmersiones tras una confirmación que indica el título y que no se puede deshacer. La eliminación MUST ser definitiva. Si falla, la inmersión MUST seguir existiendo. Si ya no existía, SHALL avisarse (RF-20, HU-28).

#### Scenario: Confirmar
- **GIVEN** un buceador que pide eliminar una inmersión suya
- **WHEN** ve la confirmación con el título y el aviso de que no se puede deshacer, y confirma
- **THEN** la inmersión deja de existir y no se puede recuperar

#### Scenario: Cancelar
- **WHEN** un buceador cancela la confirmación de eliminar
- **THEN** la inmersión no cambia

#### Scenario: Sin conexión
- **WHEN** un buceador sin conexión confirma la eliminación
- **THEN** se le avisa y la inmersión sigue existiendo

#### Scenario: Ya no existe
- **GIVEN** una inmersión ya eliminada desde otro dispositivo que todavía aparece en pantalla
- **WHEN** el autor confirma su eliminación
- **THEN** se avisa de que ya no existe

### Requirement: Solo el autor modifica sus inmersiones
Solo el autor MUST poder editar o eliminar una inmersión. Un intento de otro usuario por cualquier vía MUST rechazarse sin cambios, y una persona sin sesión MUST ser llevada a identificarse. Una inmersión privada de otro MUST tratarse exactamente como si no existiera (RF-21, RNF-6, HU-29).

#### Scenario: Intento directo
- **WHEN** un buceador intenta editar o eliminar una inmersión de otro enviando la petición directamente al servidor
- **THEN** se rechaza y la inmersión no cambia

#### Scenario: Privada ajena
- **WHEN** un buceador intenta acceder a una inmersión privada de otro, para verla, editarla o eliminarla
- **THEN** obtiene lo mismo que si la inmersión no existiera

#### Scenario: Visitante
- **WHEN** una persona sin sesión intenta crear, editar o eliminar una inmersión
- **THEN** se le lleva a iniciar sesión o registrarse y nada cambia

### Requirement: Las inmersiones se borran con la cuenta
Cuando se borra la cuenta de un usuario, todas sus inmersiones MUST borrarse dentro del mismo borrado, de forma que, si el borrado falla, no quede ninguna borrada (RF-65).

#### Scenario: Borrado con inmersiones
- **GIVEN** un buceador con inmersiones públicas y privadas
- **WHEN** el equipo borra su cuenta
- **THEN** ninguna de sus inmersiones existe ya
