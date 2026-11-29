# PRD — ScubaLog MVP

| Campo | Valor |
|---|---|
| Producto | ScubaLog |
| Versión | 1.1 |
| Fecha | 2026-11-29 |
| Autor | Oriol Grau Muñoz |
| Estado | Revisado tras la revisión adversarial |
| Base | [`alcance-mvp.md`](./alcance-mvp.md) |

> Documento de producto. No incluye diseño técnico (modelo de datos, endpoints, arquitectura ni diagramas).
> Todo lo marcado con **[SUPUESTO]** no se ha validado con el responsable de producto y hay que confirmarlo o corregirlo antes de especificarlo.

---

## 1. Problema y contexto

### 1.1 Problema
Los buceadores no tienen un lugar sencillo y centralizado donde:
- **guardar el historial de sus inmersiones** y revisarlo cuando quieran;
- **ver en un mapa** dónde han buceado;
- **compartir** una inmersión con otras personas;
- **descubrir dónde han buceado otros** cuando preparan sus próximas inmersiones o viajes.

### 1.2 Contexto
- ScubaLog es una aplicación web **mobile first**. El buceador suele registrar la inmersión desde el móvil, poco después de hacerla.
- La parte social del MVP es deliberadamente ligera: "me gusta", favoritos y compartir en WhatsApp y Facebook. No incluye seguir usuarios, comentarios ni denuncias.
- El MVP sirve para comprobar que los flujos principales funcionan de principio a fin con buceadores reales (ver §9).

---

## 2. Usuarios y jobs-to-be-done

### 2.1 Usuarios

| Rol | Descripción |
|---|---|
| **Buceador** | Usuario registrado. Registra sus inmersiones, decide en cada una si es pública o privada, explora las inmersiones públicas de otros, les da "me gusta", las guarda como favoritas y comparte las suyas públicas. |
| **Administrador** | Modera el contenido público: oculta, vuelve a mostrar o elimina inmersiones públicas. Gestiona usuarios: los consulta y los bloquea o desbloquea. **No puede ver las inmersiones privadas.** |
| **Visitante** | Persona sin sesión iniciada. Solo puede registrarse, iniciar sesión y ver la **vista previa pública** de una inmersión que le han compartido. |

**Buceador objetivo del MVP:** quien quiere registrar sus inmersiones **a partir de ahora**. Como importar logs está fuera del MVP, un buceador con un historial largo tendría que introducirlo a mano. El MVP no está pensado para ese caso.

### 2.2 Jobs-to-be-done

| ID | Rol | Cuando… | quiero… | para… |
|---|---|---|---|---|
| JTBD-1 | Buceador | acabo de hacer una inmersión | registrarla rápido desde el móvil con sus datos, fotos y vídeo | no perder el recuerdo ni los datos de la inmersión. |
| JTBD-2 | Buceador | quiero recordar o consultar mi historial | ver mis inmersiones en un listado y en un mapa | saber dónde he buceado y en qué condiciones. |
| JTBD-3 | Buceador | registro una inmersión que no quiero mostrar | marcarla como privada | controlar qué ven los demás. |
| JTBD-4 | Buceador | estoy planificando un viaje o una inmersión | explorar inmersiones públicas de otros por país, por título, por usuario y en el mapa | inspirarme y elegir destino. |
| JTBD-5 | Buceador | encuentro una inmersión de otro que me interesa | guardarla como favorita y darle "me gusta" | recuperarla más tarde y valorarla. |
| JTBD-6 | Buceador | quiero enseñar una inmersión a mis amigos | compartirla por WhatsApp o Facebook | que la vean sin esfuerzo. |
| JTBD-7 | Administrador | detecto contenido público o usuarios inapropiados | ocultar o eliminar inmersiones y bloquear usuarios | mantener la plataforma limpia. |

---

## 3. Propuesta de valor

- **Diario de inmersiones en el bolsillo.** El buceador tiene su historial siempre a mano en el móvil, con fotos, vídeo y ubicación en el mapa, y decide en cada inmersión si es pública o privada.
- **Descubrir destinos con inmersiones reales.** Un feed, una búsqueda por usuario y un mapa con inmersiones de otros buceadores, filtrables por país, que sirven como inspiración para el próximo viaje.
- **Compartir sin fricción.** Una inmersión se envía por WhatsApp o Facebook con su título, una foto y el país. **[SUPUESTO]** Como para ver la ficha completa hay que registrarse, compartir también sirve para atraer nuevos usuarios.

---

## 4. Alcance / Fuera de alcance

### 4.1 Alcance (incluido en el MVP)
- **Cuenta:**
  - Registro e inicio de sesión con email y contraseña o con Google. Un email corresponde a una sola cuenta.
  - Nombre de usuario único.
  - Recuperar la contraseña.
  - Darse de baja y borrar los datos.
- **Inmersiones:** crear, ver, editar y eliminar las propias.
  - Obligatorios: título, ubicación, fecha, duración, profundidad máxima, tipo de gas y visibilidad.
  - Opcionales: hora, centro de buceo, compañero de buceo, notas, imágenes y enlace de vídeo de YouTube o Vimeo.
- **Ubicación:** se busca un lugar por nombre y se ajusta el punto en el mapa. El país se asigna solo.
- **Visibilidad:** pública por defecto. El buceador la puede cambiar a privada.
- **Mis inmersiones:** listado, mapa y ficha detallada.
- **Descubrir inmersiones públicas de otros:**
  - Feed ordenado por fecha de la inmersión, con filtros por país y por título.
  - Búsqueda por usuario.
  - Mapa.
- **Interacción:** "me gusta" y favoritos sobre inmersiones de otros.
- **Compartir:** inmersiones públicas en WhatsApp y Facebook, con una vista previa pública.
- **Administración:** moderar inmersiones públicas y bloquear o desbloquear usuarios.
- **Idiomas y experiencia:** interfaz en español e inglés, mobile first y responsive.
- **Medición:** registro de los eventos clave del MVP.

### 4.2 Fuera de alcance (no incluido en el MVP)
- Importar o subir logs de ordenadores de buceo.
- Subir archivos de vídeo, o enlazar vídeos de plataformas distintas a YouTube y Vimeo.
- Compartir en **Instagram**.
- Seguir a otros usuarios.
- Comentarios en las inmersiones.
- Denunciar inmersiones o usuarios.
- Notificaciones de cualquier tipo, incluido avisar al autor de una acción de moderación.
- Que el administrador vea o modere inmersiones privadas.
- Dar "me gusta" o guardar como favoritas las propias inmersiones.
- Campos de temperatura del agua y visibilidad.
- Unidades imperiales (pies). Solo hay metros y minutos.
- Zonas por debajo del país (regiones, provincias, puntos de inmersión).
- Ver la ficha completa de una inmersión sin estar registrado.
- Compartir inmersiones privadas.
- Idiomas distintos al español y al inglés.
- Aplicaciones móviles nativas. El MVP es solo una aplicación web.

---

## 5. Épicas del MVP

| ID | Épica | Objetivo | JTBD | Requisitos |
|---|---|---|---|---|
| **E1** | Cuenta y acceso | Que el usuario pueda registrarse, iniciar y cerrar sesión, recuperar su contraseña y darse de baja, y que el contenido quede protegido. | — | RF-1 a RF-9 |
| **E2** | Registro de inmersiones | Que el buceador pueda crear, editar y eliminar inmersiones con sus datos, ubicación, imágenes y vídeo. | JTBD-1, JTBD-3 | RF-10 a RF-22 |
| **E3** | Mis inmersiones | Que el buceador consulte su historial en listado, en mapa y en ficha detallada. | JTBD-2 | RF-23 a RF-28 |
| **E4** | Descubrir inmersiones | Que el buceador explore inmersiones públicas de otros con el feed, la búsqueda por usuario y el mapa. | JTBD-4 | RF-29 a RF-36 |
| **E5** | Interacción social | Que el buceador pueda dar "me gusta" y guardar favoritas. | JTBD-5 | RF-37 a RF-42 |
| **E6** | Compartir | Que el buceador comparta inmersiones públicas en WhatsApp y Facebook. | JTBD-6 | RF-43 a RF-47 |
| **E7** | Administración | Que el administrador modere el contenido público y gestione usuarios. | JTBD-7 | RF-48 a RF-54 |
| **E8** | Idiomas | Que la interfaz esté disponible en español e inglés. | — | RF-55 a RF-58 |
| **E9** | Medición | Que se puedan contar los eventos clave del MVP para evaluarlo. | — | RF-59 a RF-60 |

---

## 6. Requisitos funcionales

Cada requisito describe *qué* debe hacer el sistema y se redacta de forma que se pueda verificar.

### E1 — Cuenta y acceso
- **RF-1** El visitante puede registrarse con email y contraseña.
- **RF-2** El visitante puede registrarse e iniciar sesión con su cuenta de Google.
- **RF-3** Un email corresponde a una sola cuenta. Si un usuario registrado con email y contraseña entra con Google usando ese mismo email, accede a su cuenta existente, y al revés.
- **RF-4** Al registrarse, con cualquiera de los dos métodos, el usuario elige un **nombre de usuario único** y un **nombre visible**. El sistema rechaza un nombre de usuario que ya está en uso.
- **RF-5** El usuario registrado puede iniciar y cerrar sesión.
- **RF-6** El usuario registrado con email puede **recuperar su contraseña** con un enlace que recibe en su email.
- **RF-7** Un visitante que intenta acceder a cualquier contenido es redirigido al inicio de sesión o al registro. La única excepción es la vista previa pública de una inmersión compartida (RF-46).
- **RF-8** Un usuario **bloqueado** no puede iniciar sesión, y el sistema le muestra un mensaje que indica que su cuenta está bloqueada.
- **RF-9** El usuario puede **darse de baja**. Al hacerlo se eliminan su cuenta, sus inmersiones, sus imágenes, sus "me gusta" y sus favoritas. **[SUPUESTO]** El sistema pide confirmación antes.

### E2 — Registro de inmersiones
- **RF-10** El buceador puede crear una inmersión con estos campos obligatorios: **título, ubicación, fecha, duración, profundidad máxima, tipo de gas y visibilidad**.
- **RF-11** El sistema no permite guardar una inmersión si falta algún campo obligatorio, e indica qué campo falta.
- **RF-12** El buceador puede añadir estos campos opcionales: **hora, centro de buceo, compañero de buceo y notas**.
- **RF-13** Para indicar la ubicación, el buceador puede **buscar un lugar por su nombre** (por ejemplo, "Islas Medas"). El mapa se centra en ese lugar y el buceador ajusta el punto exacto. También puede marcar el punto directamente sin buscar.
- **RF-14** El sistema asigna a cada inmersión el **país** de su punto. Si el punto está en el mar, le asigna el país de la **costa más cercana**. El buceador no elige el país, pero lo ve en la ficha.
- **RF-15** El tipo de gas se elige entre **Aire**, **Nitrox** y **Trimix**:
  - con Nitrox, el buceador indica el **% de oxígeno**;
  - con Trimix, indica el **% de oxígeno** y el **% de helio**.
- **RF-16** El buceador puede adjuntar hasta **5 imágenes** por inmersión, de hasta **5 MB** cada una.
  - Se aceptan las fotos tal como salen del móvil o de la cámara, incluido el formato **HEIC del iPhone**.
  - El sistema rechaza la sexta imagen y cualquier imagen de más de 5 MB, e informa del motivo.
- **RF-17** El buceador puede añadir **un enlace de vídeo de YouTube o Vimeo**. El vídeo **se reproduce dentro de la ficha**. El sistema rechaza los enlaces de otras plataformas e informa del motivo.
- **RF-18** Una inmersión nueva es **pública por defecto**. El buceador puede cambiarla a **privada** al crearla o al editarla.
- **RF-19** El buceador puede **editar** cualquier campo de sus propias inmersiones, incluida la visibilidad.
- **RF-20** El buceador puede **eliminar** sus propias inmersiones. **[SUPUESTO]** El sistema pide confirmación antes de eliminar.
- **RF-21** Un buceador no puede editar ni eliminar inmersiones de otros usuarios.
- **RF-22** La profundidad se indica en **metros** y la duración en **minutos**. **[SUPUESTO]** Validaciones:
  - la fecha no puede ser futura;
  - la duración y la profundidad deben ser mayores que 0;
  - los porcentajes de gas están entre 1 y 100, y la suma de oxígeno y helio no pasa de 100.

### E3 — Mis inmersiones
- **RF-23** El buceador ve un **listado** de todas sus inmersiones, ordenado por fecha de la inmersión de la más reciente a la más antigua.
- **RF-24** Cada inmersión del listado indica si es **pública**, **privada** u **oculta por moderación**.
- **RF-25** El buceador ve un **mapa** con un punto por cada una de sus inmersiones.
- **RF-26** Al pulsar una inmersión, en el listado o en el mapa, se abre su **ficha detallada**.
- **RF-27** La ficha muestra:
  - todos los datos rellenados y el país;
  - las imágenes;
  - el reproductor del vídeo, si hay enlace;
  - el número de "me gusta".
- **RF-28** Si el administrador oculta una inmersión, el autor la sigue viendo en su listado, en su mapa y en la ficha, marcada como **"oculta por moderación"**. El autor no recibe ninguna notificación.

### E4 — Descubrir inmersiones
- **RF-29** El buceador ve un **feed** solo con inmersiones **públicas de otros usuarios**. No aparecen sus propias inmersiones, ni las ocultas por moderación, ni las de usuarios bloqueados.
- **RF-30** El feed se ordena por **fecha de la inmersión**, de la más reciente a la más antigua.
- **RF-31** El buceador puede filtrar el feed por **país**, que elige de una lista.
- **RF-32** El buceador puede filtrar el feed por **texto del título**. El feed muestra las inmersiones cuyo título contiene el texto, sin distinguir mayúsculas de minúsculas. **[SUPUESTO]** Tampoco distingue acentos.
- **RF-33** Los filtros por país y por título se pueden combinar.
- **RF-34** El buceador puede **buscar usuarios** por coincidencia parcial de su nombre de usuario o de su nombre visible.
  - Cada resultado muestra los dos nombres.
  - Al elegir un usuario se ve la lista de sus inmersiones **públicas**.
- **RF-35** El buceador ve un **mapa** con las inmersiones públicas de otros usuarios, con los mismos criterios que el feed. Al pulsar un punto se abre la ficha de esa inmersión.
- **RF-36** Una inmersión **privada** nunca aparece en el feed, en la búsqueda por usuario ni en el mapa público. Tampoco se puede abrir su ficha desde la cuenta de otro usuario.

### E5 — Interacción social
- **RF-37** El buceador puede dar y quitar **"me gusta"** a una inmersión pública de otro usuario. Cada usuario cuenta como máximo un "me gusta" por inmersión.
- **RF-38** El contador de "me gusta" de la ficha se actualiza cuando el usuario da o quita su "me gusta".
- **RF-39** El buceador puede **guardar** una inmersión pública de otro usuario como **favorita** y quitarla de favoritas.
- **RF-40** El buceador **no puede** dar "me gusta" ni guardar como favoritas sus propias inmersiones.
- **RF-41** El buceador puede consultar el **listado de sus favoritas**.
- **RF-42** **[SUPUESTO]** Una inmersión favorita deja de mostrarse en las favoritas en cualquiera de estos casos:
  - pasa a privada;
  - se elimina;
  - se oculta por moderación;
  - su autor está bloqueado.

### E6 — Compartir
- **RF-43** El buceador puede compartir una inmersión **pública** en **WhatsApp** y **Facebook**.
- **RF-44** Una inmersión **privada** no ofrece la opción de compartir.
- **RF-45** Cuando se publica un enlace compartido en WhatsApp o Facebook, el mensaje muestra una vista previa con el **título**, la **primera imagen** (si la inmersión tiene) y el **país**.
- **RF-46** Quien abre el enlace sin sesión iniciada ve una **vista previa pública** de la inmersión, con el título, la primera imagen y el país, y una invitación a registrarse.
  - Para ver la ficha completa tiene que registrarse o iniciar sesión.
  - **[SUPUESTO]** Después de hacerlo, llega directamente a la ficha de esa inmersión.
- **RF-47** Si al abrir el enlace la inmersión ya no está disponible, el sistema muestra un mensaje de "inmersión no disponible", tanto en la vista previa como en la ficha. Una inmersión no está disponible si:
  - es privada;
  - se ha eliminado;
  - está oculta por moderación;
  - su autor está bloqueado.

### E7 — Administración
- **RF-48** Solo los usuarios con rol **administrador** pueden acceder a las funciones de administración.
- **RF-49** El administrador puede **ocultar** cualquier inmersión **pública**. A partir de ese momento ningún otro usuario la ve en el feed, en la búsqueda, en el mapa, en favoritas ni desde un enlace compartido.
- **RF-50** El administrador puede **volver a mostrar** una inmersión que había ocultado.
- **RF-51** El administrador puede **eliminar** cualquier inmersión **pública**. **[SUPUESTO]** La eliminación es definitiva.
- **RF-52** El administrador **no puede ver ni moderar** inmersiones **privadas**.
- **RF-53** El administrador puede **consultar el listado de usuarios** y **bloquear o desbloquear** a cualquiera de ellos.
- **RF-54** Mientras un usuario está bloqueado, sus inmersiones públicas no se muestran a los demás. Cuando se le desbloquea, vuelven a mostrarse.

### E8 — Idiomas
- **RF-55** Toda la interfaz está disponible en **español** e **inglés**.
- **RF-56** El usuario puede cambiar el idioma desde la aplicación, y el cambio se mantiene en sus siguientes sesiones.
- **RF-57** En la primera visita, el idioma se elige según el idioma del navegador. **[SUPUESTO]** Si el navegador no está en español ni en inglés, se usa el inglés.
- **RF-58** El contenido que escriben los usuarios (títulos, notas) **no se traduce**.

### E9 — Medición
- **RF-59** El sistema cuenta estos eventos:
  - registros completados, separados por método (email o Google);
  - inmersiones creadas, separadas en públicas y privadas;
  - veces que se pulsa "compartir", separadas por red social;
  - registros iniciados desde la vista previa de una inmersión compartida.
- **RF-60** **[SUPUESTO]** Los totales por semana de estos eventos se pueden consultar para evaluar el MVP. No hace falta una pantalla para ello dentro de la aplicación.

---

## 7. Requisitos no funcionales

| ID | Categoría | Requisito |
|---|---|---|
| RNF-1 | Usabilidad | La interfaz es **mobile first**: todas las funciones se pueden usar en pantallas a partir de **360 px** de ancho sin desplazarse en horizontal. |
| RNF-2 | Usabilidad | La interfaz es **responsive**. **[SUPUESTO]** A 768 px (tablet) y a 1280 px (escritorio), todas las funciones se pueden usar sin desplazarse en horizontal y sin contenido cortado. |
| RNF-3 | Usabilidad | **[SUPUESTO]** Un buceador real puede registrar una inmersión que solo tiene los campos obligatorios en menos de **2 minutos**, sin ayuda. Se mide durante las pruebas con usuarios de §9. |
| RNF-4 | Rendimiento | **[SUPUESTO]** Con un móvil de gama media y conexión 4G, el feed muestra los primeros resultados en menos de **3 s**. |
| RNF-5 | Rendimiento | **[SUPUESTO]** RNF-4 se sigue cumpliendo cuando hay **1.000 o más** inmersiones públicas. |
| RNF-6 | Privacidad | Una inmersión privada solo es accesible para su autor; tampoco el administrador puede verla. Se verifica intentando acceder a ella desde otra cuenta, desde una cuenta de administrador y desde un enlace directo. |
| RNF-7 | Seguridad | Todo el contenido requiere sesión iniciada, salvo la vista previa pública de RF-46. Nadie, tampoco el administrador, puede ver la contraseña de un usuario. |
| RNF-8 | Seguridad | En todas las pantallas, el navegador muestra la conexión como **segura**. |
| RNF-9 | Cumplimiento | La aplicación cumple el **RGPD**: informa del tratamiento de datos al registrarse y permite darse de baja y borrar los datos (RF-9). |
| RNF-10 | Accesibilidad | La interfaz cumple el nivel **WCAG 2.1 AA**. |
| RNF-11 | Compatibilidad | Funciona en las dos últimas versiones de **Chrome, Safari, Firefox y Edge**, en móvil y en escritorio. |
| RNF-12 | Idiomas | No hay textos de interfaz sin traducir en ninguno de los dos idiomas. |

---

## 8. Restricciones

| ID | Restricción |
|---|---|
| R-1 | El buceador ve sus inmersiones y explora destinos sobre **Google Maps**, según la descripción del producto. |
| R-2 | La única cuenta externa con la que se puede entrar es **Google**. |
| R-3 | El buceador **no puede subir vídeos**. Solo puede enlazar vídeos de **YouTube o Vimeo**. |
| R-4 | Como máximo **5 imágenes por inmersión**, de hasta **5 MB cada una**. |
| R-5 | Idiomas limitados a **español e inglés**. |
| R-6 | Unidades limitadas a **metros y minutos**. |
| R-7 | La zona de una inmersión es solo el **país**. |
| R-8 | Solo se comparte en **WhatsApp y Facebook**. |
| R-9 | **[SUPUESTO]** El MVP forma parte de un proyecto académico, con un plazo y un equipo limitados. |

---

## 9. Métricas de éxito

Con los usuarios que tendrá un proyecto académico, los porcentajes de adopción no son significativos. Por eso **el éxito del MVP se mide por demostración**, y además se recogen métricas básicas que sirven solo de referencia.

### 9.1 Criterio de éxito: flujos demostrables
El MVP tiene éxito si **cada uno** de estos flujos lo completa de principio a fin un buceador real sin ayuda. **[SUPUESTO]** Se prueba con al menos **5 buceadores reales**.

| ID | Flujo |
|---|---|
| C-1 | Registrarse con email y con Google, e iniciar y cerrar sesión. |
| C-2 | Crear una inmersión buscando el lugar, con 1 imagen o más y un enlace de vídeo, y verla en el listado, en el mapa y en la ficha. |
| C-3 | Encontrar una inmersión de otro usuario con el feed filtrado por país y por título, con la búsqueda por usuario y con el mapa. |
| C-4 | Dar "me gusta" a una inmersión de otro, guardarla como favorita y encontrarla en favoritas. |
| C-5 | Compartir una inmersión pública por WhatsApp y por Facebook; que la vista previa muestre título, imagen y país, y que el destinatario llegue a la ficha tras registrarse. |
| C-6 | Como administrador: ocultar una inmersión pública, comprobar que deja de verse y volver a mostrarla; bloquear a un usuario y comprobar que no puede entrar. |
| C-7 | Cambiar el idioma entre español e inglés en todas las pantallas anteriores. |

### 9.2 Métricas básicas
Son métricas descriptivas, **sin objetivo**, porque la muestra es demasiado pequeña. Se obtienen con RF-59.

| ID | Métrica |
|---|---|
| M-1 | Registros completados por semana, separados por método (email o Google). |
| M-2 | Inmersiones creadas por semana y % de ellas que son públicas. |
| M-3 | Veces que se pulsa "compartir" por semana, separadas por red. Mide la intención de compartir: no garantiza que la inmersión llegue a publicarse. |
| M-4 | Registros iniciados desde la vista previa de una inmersión compartida. |

### 9.3 Calidad
| ID | Métrica | Objetivo |
|---|---|---|
| M-5 | Errores bloqueantes. Un error es **bloqueante** si impide completar alguno de los flujos C-1 a C-7. Se detectan recorriendo todos los flujos antes de la demo en los navegadores de RNF-11. | 0 |
