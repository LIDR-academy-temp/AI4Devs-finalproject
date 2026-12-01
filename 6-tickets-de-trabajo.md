# 6. Tickets de trabajo

[← Volver al índice](./readme.md)

Tres tickets clave para resolver las [historias de usuario](./5-historias-de-usuario.md), uno por capa: base de datos, backend y frontend. El de base de datos es la fundación de los otros dos.

| Ticket | Capa | Historia | Estimación | Prioridad |
| --- | --- | --- | --- | --- |
| TK-01 · Modelo de datos de compañías, usuarios, aplicaciones y accesos | Base de datos | HU-02 (base de HU-01 y HU-03) | 5 pts | Alta |
| TK-02 · API para registrar y conectar aplicaciones | Backend | HU-01 | 8 pts | Alta |
| TK-03 · Pantalla de ingreso con Microsoft y home de aplicaciones | Frontend | HU-03 | 5 pts | Alta |

Orden sugerido: primero TK-01. Después TK-02 y TK-03 pueden avanzar en paralelo, porque el frontend puede trabajar contra una API simulada que respete el contrato acordado.

---

## TK-01 · Modelo de datos de compañías, usuarios, aplicaciones y accesos

| Campo | Valor |
| --- | --- |
| Tipo | Base de datos |
| Historia | HU-02 · Administrar compañías, usuarios y sus accesos (también sirve a HU-01 y HU-03) |
| Estimación | 5 puntos |
| Prioridad | Alta |
| Dependencias | Base de datos PostgreSQL disponible en cada entorno (desarrollo, QA y producción) |

### Objetivo

Diseñar y crear la base de datos de Plataforma. Debe guardar compañías, usuarios, aplicaciones con sus módulos, permisos y etiquetas, grupos de usuarios, y la configuración de ingreso y de sesión. Con ella se debe poder saber en una sola consulta a qué aplicaciones accede cada persona, mantener aislados los datos de cada compañía y conservar el historial.

### Qué hay que hacer

1. **Diseñar el modelo entidad-relación** con estas entidades y relaciones:

   | Entidad | Datos principales | Relaciones |
   | --- | --- | --- |
   | Compañía | Nombre, prefijo, NIT, razón social, correo, teléfono, dirección, país, logos claro y oscuro, estado. | Tiene muchos usuarios y grupos. Contrata muchas aplicaciones. |
   | Usuario | Nombres, apellidos, correo, teléfono, estado, si es administrador de compañía o global, si es usuario genérico. | Pertenece a una compañía. Está en muchos grupos. |
   | Aplicación | Nombre, descripción, logos, código único, URL de integración, estado (borrador, activa, inactiva), modo de ingreso. | Tiene muchos módulos y labels. La contratan muchas compañías. |
   | Módulo y permiso | Nombre del módulo y sus permisos de texto libre. | Un módulo pertenece a una aplicación y tiene muchos permisos. |
   | Label y etiqueta | Nombre y tipo del label, y sus etiquetas. | Un label pertenece a una aplicación. Las etiquetas se asignan a usuarios. |
   | Grupo de usuarios | Nombre, descripción, estado. | Pertenece a una compañía. Otorga permisos de módulos y tiene muchos usuarios. |
   | Configuración de ingreso | Directorio de Microsoft de la compañía, si el SSO está habilitado. | Una por compañía. |
   | Sesión | Huella del token de refresco, vencimiento, revocación. | Muchas por usuario. |
   | Credenciales de aplicación | Identificador, huella del secreto, fecha de creación. | Una vigente por aplicación. |

2. **Crear las migraciones versionadas** del esquema, junto con un mecanismo para ejecutarlas en cada despliegue.
3. **Definir las restricciones:** llaves primarias y foráneas, unicidad (código de aplicación, correo de usuario y nombre de grupo dentro de la compañía) y valores permitidos en los estados.
4. **Escribir la consulta de acceso** e incluir los índices que necesita.
5. **Agregar campos de auditoría** (quién y cuándo modificó) y de versión en lo que se edita.
6. **Preparar datos de prueba** para desarrollo y QA: compañías, usuarios de cada perfil, aplicaciones y grupos.
7. **Documentar** el diagrama entidad-relación y el diccionario de datos.

### Reglas

- **Migraciones seguras:** cada una corre en una transacción, se aplica una sola vez y en orden, y se puede ejecutar de nuevo sin efecto. Solo agregan; nunca borran datos ni columnas que el código en producción use.
- **Correo único** en toda Plataforma, sin distinguir mayúsculas.
- **Secretos nunca en claro:** de los tokens de sesión y de los secretos de aplicación solo se guarda su huella (hash). Los datos sensibles que se deben recuperar se guardan cifrados, con la clave fuera de la base.
- **Aislamiento:** grupos, usuarios y configuraciones llevan la compañía a la que pertenecen, y toda consulta de negocio filtra por ella.
- **Historial:** nada se borra físicamente; los registros se desactivan con su estado.
- **Regla de acceso:** una persona accede a una aplicación si se cumplen todas estas condiciones:
  - Un grupo **activo** de **su compañía** le da al menos un permiso de un **módulo activo** de esa aplicación.
  - La aplicación está **contratada** por la compañía.
  - La aplicación está **activa** y tiene URL de integración.

### Criterios de aceptación

- [ ] Las migraciones crean el esquema completo en una base vacía.
- [ ] Ejecutarlas de nuevo no cambia nada ni produce errores.
- [ ] Si una migración falla, no queda nada a medias y se informa cuál falló.
- [ ] La base rechaza un código de aplicación repetido, un correo repetido (aunque cambien las mayúsculas) y un nombre de grupo repetido dentro de la misma compañía.
- [ ] La consulta de acceso devuelve una aplicación solo si se cumplen todas las condiciones de la regla. No la devuelve si el grupo está inactivo, la aplicación está en borrador, no está contratada o el grupo es de otra compañía.
- [ ] Con el volumen esperado de producción, la consulta de acceso usa índices y responde en tiempos aceptables.
- [ ] Ningún token ni secreto queda guardado en claro.
- [ ] Los datos de prueba cargan sin errores.
- [ ] El diagrama y el diccionario de datos están publicados.

### Pruebas

- Pruebas de integración contra una base PostgreSQL real: migrar desde cero, repetir la migración, fallo y reversión, restricciones.
- Un caso de prueba por cada condición de la regla de acceso.
- Revisión del plan de ejecución de la consulta de acceso.

---

## TK-02 · API para registrar y conectar aplicaciones

| Campo | Valor |
| --- | --- |
| Tipo | Backend |
| Historia | HU-01 · Administrar las aplicaciones del ecosistema |
| Estimación | 8 puntos |
| Prioridad | Alta |
| Dependencias | TK-01 |

### Objetivo

Construir los servicios con los que un administrador global registra una aplicación en un asistente de cuatro pasos (datos básicos, conexión, módulos y permisos, etiquetas). Desde ahí también genera sus credenciales, prueba que la conexión funcione y la activa. Hasta completar todo con una conexión verificada, la aplicación queda en borrador.

### Qué hay que hacer

1. **Servicios del asistente** (API REST con JSON, protegida con token de sesión):

   | Servicio | Qué hace |
   | --- | --- |
   | Crear borrador | Guarda los datos básicos y deja la aplicación en borrador. |
   | Verificar código | Indica si un código está disponible mientras se escribe. |
   | Consultar avance | Devuelve en qué paso va el asistente, qué pasos están completos y si la conexión está verificada. |
   | Guardar paso | Guarda cada paso: datos básicos, conexión, módulos y permisos, o etiquetas. |
   | Generar credenciales | Crea las credenciales de la aplicación y devuelve el secreto una sola vez. |
   | Regenerar credenciales | Genera un secreto nuevo e invalida el anterior. |
   | Probar conexión | Llama a la URL de la aplicación e informa si respondió o por qué falló. |
   | Sugerir permisos | Devuelve los permisos usados en otras aplicaciones que coinciden con lo escrito. |
   | Activar | Pasa la aplicación de borrador a activa. |

2. **Validaciones** de cada entrada, con errores en un formato único: código, mensaje claro y detalle por campo.
3. **Registro de auditoría** de cada acción.
4. **Documentación del contrato** de los servicios (OpenAPI), con ejemplos de petición y respuesta.

### Reglas

- **Solo el administrador global** puede usar estos servicios. Cualquier otro perfil recibe un error de acceso denegado, validado en el servidor.
- **Código único:** se sugiere a partir del nombre (por ejemplo, `Easy Track` → `easy-track`). Usa minúsculas, números y guiones, y no se repite en Plataforma.
- **Nombres sin repetir:** los módulos no se repiten dentro de la aplicación, ni los labels. Las etiquetas no se repiten dentro de su label.
- **Permisos:** cada módulo tiene al menos uno. Se comparan sin distinguir mayúsculas, tildes ni espacios sobrantes, de modo que «Leer» y « leer » son el mismo permiso.
- **Credenciales:** el secreto se genera de forma criptográficamente segura, se guarda solo su huella y se muestra una única vez. La respuesta no se debe guardar en caché.
- **Prueba de conexión:**
  - Solo acepta URL HTTPS, con un tiempo límite de 10 segundos.
  - Bloquea direcciones internas o privadas para evitar que se use para atacar la red propia.
  - Si la conexión falla, la respuesta lo indica con un motivo entendible: no respondió a tiempo, el dominio no existe, el certificado no es válido, rechazó las credenciales, respondió algo inesperado o no fue posible conectarse.
- **Activación:** exige los cuatro pasos completos y una prueba de conexión exitosa con la URL registrada.
- **Borrador:** una aplicación en borrador no se puede contratar para ninguna compañía.

### Criterios de aceptación

- [ ] El flujo completo (los cuatro pasos, credenciales, prueba exitosa y activar) deja la aplicación activa.
- [ ] Activar con un paso pendiente o sin una prueba de conexión exitosa se rechaza con un mensaje que indica qué falta.
- [ ] El secreto solo aparece al generarlo o regenerarlo. Ninguna consulta lo devuelve después, y en la base solo existe su huella.
- [ ] Tras regenerar, el secreto anterior deja de funcionar.
- [ ] Probar un dominio inexistente devuelve «El dominio no existe». Una URL sin HTTPS se rechaza.
- [ ] Probar direcciones internas (por ejemplo, `localhost` o direcciones de metadatos de la nube) se rechaza.
- [ ] «Leer» y « leer » se guardan como un solo permiso.
- [ ] Un usuario que no es administrador global recibe acceso denegado en todos los servicios.
- [ ] Cada acción queda en la auditoría con el usuario y la fecha.
- [ ] El contrato está documentado y las respuestas coinciden con él.

### Pruebas

- Unitarias de las reglas de negocio: código, permisos, activación.
- De contrato: cada servicio responde con el formato y los códigos documentados.
- De integración con la base de datos: unicidad y que el secreto se guarde solo como huella.
- De seguridad: acceso por perfil y bloqueo de direcciones internas.

---

## TK-03 · Pantalla de ingreso con Microsoft y home de aplicaciones

| Campo | Valor |
| --- | --- |
| Tipo | Frontend |
| Historia | HU-03 · Entrar una vez y acceder a mis aplicaciones |
| Estimación | 5 puntos |
| Prioridad | Alta |
| Dependencias | Contrato de los servicios de ingreso, sesión y aplicaciones del usuario; aplicación registrada en Microsoft Entra ID |

### Objetivo

Construir la pantalla de ingreso con Microsoft, el manejo de la sesión y el home donde la persona ve sus aplicaciones habilitadas y las abre con un clic, sin volver a identificarse.

### Qué hay que hacer

1. **Pantalla de ingreso:**
   - Botón «Ingresar con Microsoft», con la autenticación en una ventana emergente.
   - Mensajes claros para cada caso de error.
2. **Manejo de sesión:**
   - Guardar el token de acceso de forma segura.
   - Renovar el token cuando vence, sin interrumpir a la persona, y cerrar la sesión.
3. **Home de aplicaciones:**
   - Una tarjeta por aplicación, con logo, nombre y descripción.
   - Estados de carga, sin aplicaciones y error.
4. **Apertura de cada aplicación** según su modo de ingreso:
   - Enlace directo.
   - Inicio de sesión único (SAML o JWT).
   - Aplicación embebida dentro de Plataforma.
5. **Textos en español e inglés.**

### Reglas

- **El token de acceso vive solo en memoria**, nunca en el almacenamiento del navegador. Si vence, se renueva una sola vez con la sesión vigente. Si la renovación falla, se vuelve a la pantalla de ingreso.
- **Cada error de ingreso tiene su mensaje:**
  - Cuenta de Microsoft sin acceso.
  - Compañía desactivada.
  - Usuario desactivado.
  - Si la persona cancela en Microsoft, vuelve al ingreso sin mostrar error.
- **El home muestra solo lo que devuelve el servidor**, ordenado por nombre. Cada aplicación se identifica y se abre por su código, nunca por su nombre.
- **Aplicación no disponible:** su tarjeta se ve deshabilitada, con un mensaje que lo explica.
- **La compañía activa va en la URL.** Al cambiar de compañía por cualquier vía (selector, logo o botón atrás), el home se recarga y nunca muestra datos de la compañía anterior.
- **Accesible y responsive:**
  - Las tarjetas se pueden recorrer con teclado y tienen nombre accesible.
  - El contraste cumple AA en tema claro y oscuro.
  - Se puede usar desde el celular.

### Criterios de aceptación

- [ ] Al ingresar con Microsoft, la persona llega al home de su compañía.
- [ ] El home muestra solo sus aplicaciones, ordenadas por nombre, y cada una abre según su modo de ingreso.
- [ ] Una aplicación embebida se muestra dentro de Plataforma sin pedir otro ingreso. Si la persona no tiene acceso, ve un mensaje de acceso denegado.
- [ ] Cuenta de otro directorio, compañía desactivada y usuario desactivado muestran cada uno su mensaje, en el idioma activo.
- [ ] Con el token vencido y la sesión vigente, la persona sigue trabajando sin volver a ingresar. Con la sesión vencida, vuelve a la pantalla de ingreso.
- [ ] El token de acceso no aparece en el almacenamiento del navegador.
- [ ] Al cambiar de compañía con el selector o con el botón atrás, el home muestra las aplicaciones de la compañía de la URL.
- [ ] Sin aplicaciones asignadas, se ve el mensaje «Aún no tienes aplicaciones asignadas».
- [ ] Funciona en Chrome, Edge, Firefox y Safari, y a 360 px de ancho sin desplazamiento horizontal.

### Pruebas

- De componentes contra una API simulada: cada error de ingreso, la renovación de sesión, los estados vacío y de error, y la apertura según el modo.
- De extremo a extremo: ingresar, ver el home, abrir una aplicación embebida y cambiar de compañía con el botón atrás.
- De accesibilidad: navegación por teclado y contraste.
