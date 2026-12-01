# 5. Historias de usuario

[← Volver al índice](./readme.md)

Plataforma centraliza las aplicaciones del ecosistema Fourier, las compañías cliente y las personas que las usan, y decide quién puede entrar a qué. Las tres historias principales siguen el recorrido completo del producto, desde que Fourier incorpora una aplicación hasta que una persona la usa:

1. **Fourier incorpora sus aplicaciones** a Plataforma (HU-01).
2. **Cada compañía organiza a su gente** y define a qué aplicaciones accede cada persona (HU-02).
3. **Cada persona entra una sola vez** y encuentra todo lo que necesita (HU-03).

---

## HU-01 · Administrar las aplicaciones del ecosistema

**Como** administrador global de Fourier,
**quiero** registrar las aplicaciones que ofrecemos, definir sus partes y conectarlas a Plataforma,
**para** ponerlas a disposición de las compañías cliente de forma ordenada y sin configuraciones manuales.

### Necesidad

Fourier ofrece varias aplicaciones (soluciones) a sus clientes. Para incorporarlas se necesita un lugar propio donde el equipo de Fourier pueda dar de alta una aplicación, describir qué partes tiene, qué se puede hacer en cada una y dejarla lista para que los clientes la usen.

### Criterios de aceptación

- Puedo crear una aplicación con su nombre, descripción, logos y un código que la identifica de forma única.
- Puedo dividir la aplicación en **módulos** y definir qué acciones (permisos) permite cada uno, sin limitarme a una lista fija.
- Puedo definir **etiquetas** que restringen qué información ve cada persona dentro de la aplicación (por ejemplo, por área o por producto).
- El registro me guía paso a paso y me deja comprobar que la aplicación está bien conectada antes de habilitarla.
- Si no termino el registro, la aplicación queda en borrador y ningún cliente puede usarla.
- Puedo desactivar una aplicación, un módulo o una etiqueta. Antes de retirarlos, veo qué compañías, grupos y personas los están usando, y lo que esté en uso no se elimina.
- Solo los administradores globales de Fourier pueden administrar las aplicaciones.

### Fuera de alcance

- Desarrollar o desplegar las aplicaciones en sí.

---

## HU-02 · Administrar compañías, usuarios y sus accesos

**Como** administrador (global de Fourier o de una compañía cliente),
**quiero** gestionar las compañías, sus usuarios y los grupos que definen a qué aplicaciones accede cada persona,
**para** que cada quien tenga exactamente los accesos que necesita, y que cada compañía resuelva sus altas y cambios sin pedirle todo a Fourier.

### Necesidad

Plataforma atiende a varias compañías cliente, y cada una tiene sus propios usuarios y sus propias necesidades de acceso. Fourier necesita dar de alta compañías y decidir qué aplicaciones tiene contratadas cada una. A su vez, cada compañía necesita administrar a su gente: crear usuarios, organizarlos por equipos y darles acceso a las aplicaciones que contrató, sin ver ni tocar los datos de otras compañías. Además, nada se debe perder: lo que se retira se desactiva para conservar el historial.

### Criterios de aceptación

**Compañías**

- Como administrador global, puedo crear y editar compañías con sus datos de identificación, contacto y marca, y elegir qué aplicaciones tienen contratadas.
- Como administrador global, puedo cambiar de compañía para administrar cualquiera de ellas.
- Como administrador de compañía, solo veo y edito mi propia compañía.
- Si desactivo una compañía, ninguna de sus personas puede entrar. Al reactivarla, recuperan el acceso las que estaban activas antes.

**Usuarios**

- Puedo crear usuarios uno a uno o cargar muchos a la vez desde una plantilla, y al terminar sé cuáles se cargaron y cuáles no, con el motivo.
- Un mismo correo no se repite en ninguna compañía.
- Puedo desactivar y reactivar a una persona sin perder sus accesos.
- Puedo crear cuentas compartidas (usuarios genéricos) y saber qué persona usa la cuenta cada vez que alguien ingresa.
- Solo un administrador global puede nombrar o retirar administradores, y siempre queda al menos un administrador global.

**Grupos y accesos**

- Puedo crear grupos (por ejemplo, "Ventas" u "Operaciones") con los módulos que necesita ese equipo, eligiendo solo entre las aplicaciones que mi compañía tiene contratadas.
- Doy acceso a una persona agregándola a un grupo. Si la quito, pierde lo que ese grupo le daba, pero conserva lo que le dan sus otros grupos.
- Los cambios en un grupo se aplican de inmediato a todas sus personas.
- Puedo reutilizar un grupo como base para otro, o copiarlo a otra compañía (solo el administrador global).
- Puedo asignar etiquetas a las personas para limitar la información que ven dentro de cada aplicación, también a muchas a la vez.

**Transversal**

- Queda registro de quién hizo cada cambio importante y cuándo.
- Al cambiar de compañía, todo lo que veo corresponde a la compañía elegida.

### Fuera de alcance

- Cambios sobre las aplicaciones en sí (HU-01).

---

## HU-03 · Entrar una vez y acceder a mis aplicaciones

**Como** persona que trabaja en una compañía cliente,
**quiero** entrar a Plataforma con mi cuenta corporativa y encontrar en un solo lugar las aplicaciones que tengo habilitadas,
**para** abrirlas sin recordar varias contraseñas ni pedir accesos uno por uno.

### Necesidad

Las personas de las compañías cliente usan varias aplicaciones de Fourier. Para no manejar un ingreso distinto en cada una, ni dudar de a qué tienen acceso, necesitan una única puerta de entrada, con la identidad corporativa que ya usan, que les muestre solo lo que les corresponde y les permita abrir cada aplicación sin volver a identificarse.

### Criterios de aceptación

- Puedo entrar con mi cuenta corporativa de Microsoft, si mi compañía lo tiene habilitado. Si no, entro con mi correo y una contraseña de Plataforma.
- Al entrar, quedo ubicado en mi compañía.
- Veo solo las aplicaciones que mis grupos me habilitan. Si no tengo ninguna, se me indica claramente.
- Puedo abrir cualquiera de mis aplicaciones con un clic, sin volver a identificarme.
- Si mi usuario o mi compañía están desactivados, no puedo entrar y se me explica el motivo con un mensaje claro.
- Si cambian mis accesos, lo veo reflejado la próxima vez que consulto mis aplicaciones.
- Desde cualquier pantalla tengo a mano mi perfil, las notificaciones de mis aplicaciones y la ayuda de mi proyecto.
- Puedo usar Plataforma en español o en inglés, desde el computador o el celular.

### Fuera de alcance

- Lo que pasa dentro de cada aplicación una vez abierta.
- La recuperación de contraseña, que sigue como pregunta abierta en el PRD.

---

## Siguiente paso

Cada historia se divide en tickets de trabajo, que sí incluyen el detalle técnico: modelo de datos, endpoints de la API, pantallas, pruebas y despliegue.
