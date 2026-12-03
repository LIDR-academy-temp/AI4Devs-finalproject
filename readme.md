## Índice

0. [Ficha del proyecto](#0-ficha-del-proyecto)
1. [Descripción general del producto](#1-descripción-general-del-producto)
2. [Arquitectura del sistema](#2-arquitectura-del-sistema)
3. [Modelo de datos](#3-modelo-de-datos)
4. [Especificación de la API](#4-especificación-de-la-api)
5. [Historias de usuario](#5-historias-de-usuario)
6. [Tickets de trabajo](#6-tickets-de-trabajo)
7. [Pull requests](#7-pull-requests)

---

## 0. Ficha del proyecto

### **0.1. Tu nombre completo:**
Oriol Grau Muñoz
### **0.2. Nombre del proyecto:**
ScubaLog
### **0.3. Descripción breve del proyecto:**
Una aplicación para guardar un registro de tus inmersiones, compartir una inmersión por WhatsApp o Facebook o en la misma aplicación y ver inmersiones de otros usuarios.
### **0.4. URL del proyecto:**

> Puede ser pública o privada, en cuyo caso deberás compartir los accesos de manera segura. Puedes enviarlos a [alvaro@lidr.co](mailto:alvaro@lidr.co) usando algún servicio como [onetimesecret](https://onetimesecret.com/).

### 0.5. URL o archivo comprimido del repositorio

https://github.com/Oriol-Grau/AI4Devs-finalproject


---

## 1. Descripción general del producto

### **1.1. Objetivo:**

Como buceador necesito una aplicación para registrar mis inmersiones y poder revisarlas cuando quiera.

ScubaLog resuelve esto dando un espacio donde poder registrar sus inmersiones, compartirlas por redes sociales o ver inmersiones de otros usuarios para próximas inmersiones o viajes. Además, integra estas inmersiones en Google Maps para ver posibles destinos.

- **Para quién:** Buceadores
- **Qué introduce el usuario:** Registra inmersiones con su localización, centro de buceo (opcional), duración, profundidad máxima y tipo de gas usado. Opcionalmente, puede añadir un enlace a un vídeo de la inmersión en YouTube o Vimeo.

- **Qué le devuelve el sistema:** Un listado de las inmersiones del usuario y un mapa (Google Maps) con las inmersiones realizadas.

### **1.2. Características y funcionalidades principales:**

Funcionalidades definidas para el MVP. **Todavía no están implementadas:** el proyecto está en fase de documentación de producto.

| Área | Qué permite |
|---|---|
| **Cuenta y acceso** | Registrarse e iniciar sesión con email y contraseña o con Google, elegir un nombre de usuario único y un nombre visible, recuperar la contraseña y darse de baja borrando los datos. |
| **Registro de inmersiones** | Crear, editar y eliminar inmersiones. Son obligatorios el título, la ubicación, la fecha, la duración, la profundidad máxima, el tipo de gas (Aire, Nitrox o Trimix) y la visibilidad. Son opcionales la hora, el centro de buceo, el compañero, las notas, hasta 5 imágenes (JPEG, PNG o HEIC, de hasta 5 MB cada una) y un enlace de vídeo de YouTube o Vimeo. |
| **Ubicación** | Buscar un lugar por su nombre y ajustar el punto en Google Maps. El país se asigna solo. |
| **Mis inmersiones** | Listado, mapa y ficha detallada de cada inmersión. |
| **Descubrir** | Feed con las inmersiones públicas de otros, con filtros por país y por título, búsqueda de usuarios y mapa público. |
| **Interacción social** | Dar «me gusta» y guardar como favoritas las inmersiones de otros. Las favoritas son privadas. |
| **Compartir** | Compartir las inmersiones públicas propias por WhatsApp y Facebook. Sin sesión solo se ve una vista previa con el título, la primera imagen y el país. |
| **Administración** | Ocultar, volver a mostrar o eliminar inmersiones públicas, y consultar, bloquear o desbloquear usuarios. |
| **Idiomas** | Interfaz en español e inglés. El contenido que escriben los usuarios no se traduce. |
| **Medición** | Totales semanales de registros, inmersiones creadas, pulsaciones en «compartir» y registros que llegan desde una vista previa. |

**Reglas y calidad:**

- Una inmersión es **pública por defecto**. Si es **privada**, solo la ve su autor; tampoco el administrador.
- La interfaz es **mobile first** y responsive, para las dos últimas versiones de Chrome, Safari, Firefox y Edge.
- Cumple el nivel **WCAG 2.1 AA** de accesibilidad.

**Fuera del MVP**, entre otras cosas: importar logs de ordenadores de buceo, subir archivos de vídeo, comentarios, seguir a otros usuarios, notificaciones, compartir en Instagram y aplicaciones móviles nativas.

El detalle está en el [PRD](docs/prd/scubalog-mvp.md), el [alcance](docs/prd/alcance-mvp.md) y las [historias de usuario](docs/prd/historias-usuario.md).

### **1.3. Diseño y experiencia de usuario:**

> Proporciona imágenes y/o videotutorial mostrando la experiencia del usuario desde que aterriza en la aplicación, pasando por todas las funcionalidades principales.

### **1.4. Instrucciones de instalación:**
> Documenta de manera precisa las instrucciones para instalar y poner en marcha el proyecto en local (librerías, backend, frontend, servidor, base de datos, migraciones y semillas de datos, etc.)

---

## 2. Arquitectura del Sistema

### **2.1. Diagrama de arquitectura:**
> Usa el formato que consideres más adecuado para representar los componentes principales de la aplicación y las tecnologías utilizadas. Explica si sigue algún patrón predefinido, justifica por qué se ha elegido esta arquitectura, y destaca los beneficios principales que aportan al proyecto y justifican su uso, así como sacrificios o déficits que implica.


### **2.2. Descripción de componentes principales:**

> Describe los componentes más importantes, incluyendo la tecnología utilizada

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

> Representa la estructura del proyecto y explica brevemente el propósito de las carpetas principales, así como si obedece a algún patrón o arquitectura específica.

### **2.4. Infraestructura y despliegue**

> Detalla la infraestructura del proyecto, incluyendo un diagrama en el formato que creas conveniente, y explica el proceso de despliegue que se sigue

### **2.5. Seguridad**

> Enumera y describe las prácticas de seguridad principales que se han implementado en el proyecto, añadiendo ejemplos si procede

### **2.6. Tests**

> Describe brevemente algunos de los tests realizados

---

## 3. Modelo de Datos

### **3.1. Diagrama del modelo de datos:**

> Recomendamos usar mermaid para el modelo de datos, y utilizar todos los parámetros que permite la sintaxis para dar el máximo detalle, por ejemplo las claves primarias y foráneas.


### **3.2. Descripción de entidades principales:**

> Recuerda incluir el máximo detalle de cada entidad, como el nombre y tipo de cada atributo, descripción breve si procede, claves primarias y foráneas, relaciones y tipo de relación, restricciones (unique, not null…), etc.

---

## 4. Especificación de la API

> Si tu backend se comunica a través de API, describe los endpoints principales (máximo 3) en formato OpenAPI. Opcionalmente puedes añadir un ejemplo de petición y de respuesta para mayor claridad

---

## 5. Historias de Usuario

> Documenta 3 de las historias de usuario principales utilizadas durante el desarrollo, teniendo en cuenta las buenas prácticas de producto al respecto.

Se han elegido tres historias que recorren el ciclo principal del producto: **registrar** una inmersión, **descubrir** las de otros y **compartir** una para atraer a nuevos buceadores. El backlog completo, con una carpeta por épica, está en [`docs/backlog/`](docs/backlog/README.md).

**Historia de Usuario 1**

**HU-13 — Crear una inmersión**

> Como **buceador**, quiero crear una inmersión con sus datos obligatorios para guardarla en mi historial.

- **Épica:** E2 — Registro de inmersiones · **Requisitos:** RF-10
- **Valor:** es la base del producto: sin inmersiones registradas no hay historial, ni mapa, ni nada que descubrir o compartir.
- **Dependencias:** sesión iniciada (E1) y, para completar el formulario, la ubicación (HU-16 y HU-17), el tipo de gas (HU-19) y la visibilidad (HU-25).

Criterios de aceptación principales (6 de 9):

| Criterio | Dado | Cuando | Entonces | Origen |
|---|---|---|---|---|
| CA-1 · Creación correcta | un buceador con sesión | rellena título, ubicación, fecha, duración, profundidad máxima, tipo de gas y visibilidad, y guarda | se crea una inmersión suya con esos datos | RF-10 |
| CA-2 · Solo lo obligatorio | un buceador que no rellena ningún dato opcional | guarda con los obligatorios completos | la inmersión se crea | RF-10, RF-12 |
| CA-3 · Registro rápido | un buceador real con un móvil, sin ayuda | registra una inmersión solo con los campos obligatorios | lo consigue en menos de 2 minutos | RNF-3 |
| CA-6 · Guardar dos veces | un buceador en el formulario completo | pulsa guardar varias veces seguidas | se crea una sola inmersión | Revisión de criterios |
| CA-7 · Fallo al guardar | un buceador que se ha quedado sin conexión | intenta guardar | se le avisa de que no se ha guardado y lo escrito sigue en pantalla para reintentarlo | Revisión de criterios |
| CA-8 · Salir a medias | un buceador con datos escritos sin guardar | intenta salir del formulario | se le pide confirmación; si sale, no se guarda ninguna inmersión ni borrador | Revisión de criterios |

[Ver la historia completa](docs/backlog/E2-registro-de-inmersiones/HU-13-crear-inmersion.md)

**Historia de Usuario 2**

**HU-44 — Mapa de inmersiones de otros**

> Como **buceador**, quiero explorar en un mapa las inmersiones públicas de otros para descubrir destinos.

- **Épica:** E4 — Descubrir inmersiones · **Requisitos:** RF-35
- **Valor:** permite encontrar destinos para próximas inmersiones o viajes viendo dónde han buceado otros.
- **Dependencias:** inmersiones públicas ya registradas (E2), los filtros del feed (HU-39 y HU-40) y la ficha de una inmersión de otro (HU-45).

Criterios de aceptación principales (6 de 12):

| Criterio | Dado | Cuando | Entonces | Origen |
|---|---|---|---|---|
| CA-1 · Públicas de otros | inmersiones públicas de otros usuarios | el buceador abre el mapa público | ve un punto por cada una | RF-35 |
| CA-2 · Mismas exclusiones que el feed | inmersiones propias, ocultas o de usuarios bloqueados | se abre el mapa público | no aparecen | RF-35, RF-29 |
| CA-4 · Abrir la ficha | un punto del mapa | el buceador lo pulsa | se abre la ficha de esa inmersión | RF-35 |
| CA-5 · Filtros | un buceador en el mapa público | filtra por país o por título | solo ve los puntos que cumplen, con las mismas reglas que en el feed | RF-35 |
| CA-7 · Puntos juntos | varias inmersiones en el mismo sitio o muy cerca | se ve el mapa | se agrupan indicando cuántas son y se puede llegar a cada una, distinguiéndolas por título y autor | Revisión de criterios |
| CA-11 · Sin ratón | un buceador que usa el teclado o un lector de pantalla | quiere llegar a una inmersión | puede hacerlo desde el mapa o, de forma equivalente, desde el feed | RNF-10 |

[Ver la historia completa](docs/backlog/E4-descubrir-inmersiones/HU-44-mapa-publico.md)

**Historia de Usuario 3**

**HU-57 — Vista previa para el visitante**

> Como **visitante**, quiero ver una vista previa de la inmersión que me han compartido para decidir si me registro.

- **Épica:** E6 — Compartir · **Requisitos:** RF-46
- **Valor:** es la puerta de entrada para quien no conoce la aplicación: enseña lo justo para invitar a registrarse sin exponer el resto del contenido.
- **Dependencias:** compartir una inmersión (HU-53 y HU-54), llegar a la ficha tras identificarse (HU-58) y el aviso de inmersión no disponible (HU-59).

Criterios de aceptación principales (6 de 11):

| Criterio | Dado | Cuando | Entonces | Origen |
|---|---|---|---|---|
| CA-1 · Ver la vista previa | una persona sin sesión con el enlace de una inmersión disponible | lo abre | ve el título, la primera imagen y el país | RF-46 |
| CA-2 · Invitación | un visitante en la vista previa | la mira | se le invita a registrarse o iniciar sesión para ver la ficha completa | RF-46 |
| CA-3 · Nada más | un visitante en la vista previa | la recorre | no ve otros datos, otras fotos, el vídeo, el punto ni el autor | RF-46 |
| CA-4 · Resto protegido | un visitante en la vista previa | intenta llegar a otro contenido | se le pide iniciar sesión o registrarse | RF-7 |
| CA-5 · Sin imagen | una inmersión sin fotos | el visitante abre el enlace | ve el título, el país y una imagen genérica | RF-46 |
| CA-11 · Fallo de carga | una vista previa que no se puede cargar | el visitante abre el enlace | ve un aviso y puede reintentarlo; no se le dice que la inmersión no está disponible | Revisión de criterios |

[Ver la historia completa](docs/backlog/E6-compartir/HU-57-vista-previa-visitante.md)

---

## 6. Tickets de Trabajo

> Documenta 3 de los tickets de trabajo principales del desarrollo, uno de backend, uno de frontend, y uno de bases de datos. Da todo el detalle requerido para desarrollar la tarea de inicio a fin teniendo en cuenta las buenas prácticas al respecto. 

**Ticket 1**

**Ticket 2**

**Ticket 3**

---

## 7. Pull Requests

> Documenta 3 de las Pull Requests realizadas durante la ejecución del proyecto

**Pull Request 1**

**Pull Request 2**

**Pull Request 3**

