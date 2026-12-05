# Prompts utilizados

[← Volver al índice](./readme.md)

> Detalla en esta sección los prompts principales utilizados durante la creación del proyecto, que justifiquen el uso de asistentes de código en todas las fases del ciclo de vida del desarrollo. Esperamos un máximo de 3 por sección, principalmente los de creación inicial o  los de corrección o adición de funcionalidades que consideres más relevantes.
Puedes añadir adicionalmente la conversación completa como link o archivo adjunto si así lo consideras


## Índice

1. [Descripción general del producto](#1-descripción-general-del-producto)
2. [Arquitectura del sistema](#2-arquitectura-del-sistema)
3. [Modelo de datos](#3-modelo-de-datos)
4. [Especificación de la API](#4-especificación-de-la-api)
5. [Historias de usuario](#5-historias-de-usuario)
6. [Tickets de trabajo](#6-tickets-de-trabajo)
7. [Pull requests](#7-pull-requests)

---

## 1. Descripción general del producto

**Prompt 1:**

```
Actúa como un product manager senior con experiencia en plataformas de identidad y control de acceso (IAM).
Vamos a documentar "Plataforma", el componente transversal del ecosistema Fourier, desde el que se administran
aplicaciones, módulos, compañías, grupos de usuarios y usuarios. Todas las soluciones de la compañía dependen de él
para sus permisos y accesos. El proyecto es una reingeniería: hay que reconstruirlo sin depender de la herramienta
low-code con la que se hizo originalmente, conservar su flujo funcional y sumar estas reglas nuevas:
- Dos niveles de administración (global y por compañía).
- Un asistente para conectar aplicaciones.
- SSO con Microsoft Entra ID.
- Aplicaciones de terceros embebidas de forma segura.

Antes de escribir nada, hazme las preguntas que necesites para entender el contexto de negocio.
Después redacta la sección "1. Descripción general del producto" en Markdown y en español, con:
la descripción general, una visión estratégica (fase actual y visión futura), los objetivos del proyecto y una
tabla "Problema actual / Cómo lo resuelve Plataforma".
```

**Prompt 2:**

```
Con base en la descripción anterior, redacta la sección "1.2. Características y funcionalidades principales".
Agrúpalas por bloques con un emoji en el título (inicio de sesión, control de acceso, administración global,
administración de compañía, asistente de conexión, aplicaciones embebidas, auditoría).
Incluye estas reglas de negocio:
- Con el SSO activo, la compañía solo ingresa con Microsoft.
- Si la compañía está desactivada, se bloquea el ingreso con un mensaje claro.
- El último administrador global no puede quitarse el rol.
- Nada se elimina: se desactiva para conservar el historial.
Agrega una tabla de permisos por menú (Gestión de soluciones, Gestión de compañías, Grupos y usuarios) para el
administrador global y el de compañía. Cierra con las fases del ciclo de vida del proyecto: descubrimiento, UX/UI,
desarrollo, pruebas y lanzamiento.
```

**Prompt 3:**

```
Completa las secciones "1.3. Diseño y experiencia de usuario" y "1.4. Instrucciones de instalación".
En 1.3 describe el recorrido del usuario paso a paso: ingreso, home de aplicaciones, selector de compañía (solo
administradores globales), administración de la compañía con carga masiva de usuarios, y administración global.
Menciona que la interfaz usa shadcn/ui, Tailwind, tema claro/oscuro y español/inglés.
En 1.4 escribe las instrucciones para levantar el proyecto en local: clonar el repositorio, instalar y arrancar el
frontend (React + TypeScript con Vite) y el backend (NestJS), configurar el .env a partir de un .env.example,
ejecutar las migraciones y cargar los datos de prueba. Usa bloques de código bash. Revisa además el documento
completo y corrige la redacción para que sea clara, directa y sin repeticiones.
```

---

## 2. Arquitectura del Sistema

### **2.1. Diagrama de arquitectura:**

**Prompt 1:**

```
Actúa como un arquitecto de software experto en AWS y en arquitectura hexagonal.
Contexto: Plataforma Fourier tiene un frontend SPA en React + TypeScript y un backend API REST en NestJS. La base de
datos es Amazon Aurora PostgreSQL Serverless v2. El backend corre en EC2 detrás de un ALB y el frontend se sirve desde
S3 con CloudFront. Se integra con Microsoft Entra ID (OIDC), DronaHQ (microapps embebidas con tokens por usuario),
Nexus Hub (iframe) y GLPI (Help Center vía API REST). Los secretos viven en AWS Secrets Manager.
Genera un diagrama de arquitectura general en Mermaid (flowchart LR) con todos estos componentes, la VPC y los flujos
etiquetados (HTTPS, /api/*, TLS, OIDC, iframe). No inventes componentes que no te he mencionado.
```

**Prompt 2:**

```
Ahora genera un segundo diagrama Mermaid que muestre la arquitectura hexagonal (puertos y adaptadores) que comparten
el frontend y el backend: adaptadores primarios (controllers REST de NestJS, componentes React), núcleo con casos de uso,
puertos de entrada y salida, y dominio, más los adaptadores secundarios (repositorios PostgreSQL, clientes de Entra ID,
DronaHQ y GLPI, cliente HTTP y MSAL). Las dependencias deben apuntar siempre hacia el núcleo.
Debajo del diagrama explica el patrón: qué contiene cada capa, cuál es la regla de dependencia y qué casos de uso
de ejemplo tiene (IniciarSesionConMicrosoft, ListarAplicacionesDelUsuario, AsignarUsuarioAGrupo, CrearCompania).
```

**Prompt 3:**

```
Justifica por qué elegimos esta arquitectura. Escribe una tabla "Beneficio / Cómo se obtiene" (reglas de negocio
protegidas, integraciones intercambiables, pruebas rápidas, convivencia con la Plataforma anterior, despliegues
independientes, frontend barato, base de datos elástica). Después, una lista honesta de "Sacrificios y déficits":
más capas y mapeadores, curva de aprendizaje, hexagonal en React es poco habitual, EC2 como punto único de falla y
arranque en frío de Aurora Serverless. Para cada déficit indica cómo lo mitigamos. Sé crítico y no le vendas la
arquitectura al lector.
```

### **2.2. Descripción de componentes principales:**

**Prompt 1:**

```
Describe los componentes principales del backend NestJS en una tabla "Componente / Tecnología / Responsabilidad":
dominio (entidades y value objects como Company, Application, Module, Permission, UserGroup, User, Email, CompanyId),
casos de uso, puertos de salida (CompanyRepository, UserRepository, GroupRepository, SessionRepository,
IdentityProvider, EmbedTokenProvider, AuditLog), adaptadores de entrada (controllers, guards, pipes, filtros),
adaptador de persistencia, adaptadores externos (jose para validar el idToken, clientes HTTP), módulos de NestJS
que enlazan puertos y adaptadores, y observabilidad con pino y CloudWatch.
```

**Prompt 2:**

```
Haz lo mismo para el frontend React. Tecnologías: React 19, React Router, TanStack Query, React Hook Form + Zod,
MSAL Browser, shadcn/ui, Tailwind CSS e i18next. Incluye el dominio del frontend (permisos por menú con una función
can()), los casos de uso (iniciarSesion, obtenerHome, crearUsuario, asignarGrupo), los puertos (AuthGateway,
CompanyGateway, UserGateway, SessionStorage, IdentityProvider), los adaptadores y un contenedor de dependencias con
un contexto de React que inyecte adaptadores reales en producción y en memoria en las pruebas.
Deja claro que los componentes nunca llaman a fetch directamente.
```

**Prompt 3:**

```
Agrega una tercera tabla con los componentes de infraestructura (CDN, cómputo, base de datos, secretos, identidad)
y revisa las tres tablas: que no se contradigan con los diagramas de la sección 2.1, que se nombre la misma tecnología
en todos lados (por ejemplo, decide si el ORM es TypeORM o Prisma o déjalo abierto de forma explícita) y que cada
responsabilidad quepa en una o dos frases.
```

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

**Prompt 1:**

```
Propón la estructura de carpetas del backend NestJS con arquitectura hexagonal organizada por bounded context:
identity, companies, applications, users, groups, access, integrations y audit. Dentro de cada contexto usa las capas
domain/ (entities, value-objects, errors), application/ (use-cases, ports, dto) e infrastructure/ (http, persistence,
y el módulo de Nest). Desarrolla por completo el contexto users como ejemplo y anota en cada carpeta qué archivos
contiene. Incluye shared/, migrations/ y test/ con las carpetas unit, integration y e2e. Muéstralo como un árbol en
un bloque de código.
```

**Prompt 2:**

```
Ahora genera el árbol equivalente para el frontend React, también hexagonal y por contexto, con una capa ui/ como
adaptador primario (páginas, componentes y hooks que llaman a los casos de uso). Incluye la carpeta shared con los
componentes de shadcn/ui, la configuración de i18n y el contenedor de dependencias, y la carpeta de pruebas con los
gateways en memoria y los tests de Playwright.
```

**Prompt 3:**

```
Escribe un párrafo introductorio de alto nivel que explique cómo se divide el proyecto (dos aplicaciones, por contexto
de negocio y por capa) y, al final, una tabla "Carpeta / Propósito" que resuma domain, application, infrastructure,
ui y shared con sus reglas de dependencia. Comprueba que los nombres de las clases del árbol coincidan con los usados
en la sección 2.2.
```

### **2.4. Infraestructura y despliegue**

**Prompt 1:**

```
Actúa como ingeniero DevOps con experiencia en AWS. Diseña la infraestructura de producción de Plataforma:
CloudFront con certificado ACM (comportamiento por defecto hacia S3 y /api/* hacia el ALB), un bucket S3 privado con
Origin Access Control y versionado, un ALB con health check en /api/v1/health, EC2 en subred privada con Node.js LTS
(systemd o PM2, administración por SSM sin SSH), Aurora PostgreSQL Serverless v2 en subred privada con TLS, KMS y
copias automáticas, Secrets Manager y CloudWatch con alarmas.
Entrega un diagrama Mermaid (flowchart TB) y una tabla "Recurso / Configuración".
```

**Prompt 2:**

```
Describe el proceso de despliegue paso a paso:
1. CI en cada pull request (lint, pruebas unitarias y de integración, build y e2e).
2. Despliegue del frontend: subir los assets con hash a S3, luego index.html, e invalidar index.html en CloudFront.
3. Despliegue del backend: copiar el artefacto a la EC2, ejecutar las migraciones y reiniciar el servicio.
4. Verificación con el health check y una prueba de humo (ingreso y home).
5. Vuelta atrás para cada parte.
Explica por qué las migraciones deben ser aditivas para que la versión anterior siga funcionando, y menciona los
tres entornos: desarrollo, QA y producción.
```

**Prompt 3:**

```
Escribe un workflow de GitHub Actions de ejemplo para este proceso: un job de CI que corra en cada pull request para
frontend y backend, y un job de despliegue a QA al hacer merge a main que use OIDC para asumir un rol de IAM (sin
llaves de acceso guardadas). No lo incluyas completo en el documento: resúmelo en el paso 1 del proceso de despliegue
y revisa que la sección no prometa nada que la infraestructura descrita no soporte.
```

### **2.5. Seguridad**

**Prompt 1:**

```
Actúa como especialista en seguridad de aplicaciones (OWASP ASVS y OWASP Top 10). Lista las prácticas de seguridad de
Plataforma en una tabla "Práctica / Descripción". Cubre:
- SSO con Entra ID: validar firma con JWKS, issuer, audience, tenant y nonce.
- Sesión: JWT de acceso de 15 minutos y token de refresco rotativo en cookie HttpOnly, Secure y SameSite.
- Autorización en el dominio, CSRF y CORS con lista explícita de orígenes, validación de entradas con DTOs y value
  objects, límite de intentos con 429 y Retry-After, mínimo privilegio en base de datos.
- CSP en CloudFront, integraciones seguras con DronaHQ y GLPI, secretos en Secrets Manager, logs sin datos sensibles
  y segmentación de red.
```

**Prompt 2:**

```
Agrega un ejemplo corto en TypeScript que muestre cómo la regla de acceso vive en el dominio y no en el controller:
una función pura canManageCompany(user, companyId), un caso de uso ListCompanyUsers que la aplica y devuelve un error
de dominio si no hay permiso, y un UsersController de NestJS protegido con un SessionGuard que solo invoca el caso de
uso. Debe quedar claro que un administrador de compañía no puede ver usuarios de otra compañía aunque cambie el
companyId de la URL.
```

**Prompt 3:**

```
Revisa la sección de seguridad como si fueras un pentester. Para las aplicaciones embebidas en iframe (DronaHQ y
Nexus Hub) y el selector de compañía, ¿qué ataques ves posibles (clickjacking, IDOR entre compañías, fuga de tokens
en la URL, CSRF sobre el endpoint de refresco)? Dime cuáles ya están cubiertos por las prácticas de la tabla y
propón los cambios mínimos para cubrir los que falten, por ejemplo frame-src explícito en la CSP o tokens de embebido
de un solo uso y de vida corta.
```

### **2.6. Tests**

**Prompt 1:**

```
Define la estrategia de pruebas de Plataforma aprovechando la arquitectura hexagonal: el núcleo se prueba aislado y
cada adaptador contra su tecnología real. Entrega una tabla "Nivel / Herramienta / Qué cubre" con los niveles
dominio, casos de uso con adaptadores en memoria, adaptadores de persistencia con Testcontainers, API e2e con
Jest + Supertest, componentes con Vitest + Testing Library y end-to-end con Playwright.
```

**Prompt 2:**

```
Escribe ejemplos concretos de pruebas para cada nivel, en una lista corta y fácil de leer:
- Dominio: un administrador de compañía gestiona su compañía pero no otra; el último administrador global no puede
  quitarse el rol.
- Value objects: Email.from('no-es-un-correo') lanza un error y el correo se normaliza a minúsculas.
- Casos de uso: desactivar un usuario revoca sus sesiones.
- Persistencia: no se pueden repetir correos con distinto uso de mayúsculas.
- API: /auth/sso responde 401 con un idToken de otro tenant.
- E2E: un usuario entra con Microsoft y ve solo sus aplicaciones.
```

**Prompt 3:**

```
Genera el esqueleto de una prueba unitaria en Jest para el caso de uso ListCompanyUsers usando un
InMemoryUserRepository, con los casos: administrador global de cualquier compañía, administrador de su propia
compañía, administrador de otra compañía (debe fallar) y usuario sin rol de administrador (debe fallar).
Añade al documento un resumen de una línea que diga qué umbral de cobertura exigiremos en CI para el dominio y los
casos de uso.
```

---

### 3. Modelo de Datos

**Prompt 1:**

```
Actúa como arquitecto de datos experto en PostgreSQL. Te comparto el esquema actual de la Plataforma heredada
(tablas tbl_company, tbl_user, tbl_app, tbl_company_app, tbl_module, permisos, grupos, etiquetas y sus tablas de
relación). Analízalo y documenta el modelo de datos en dos schemas:
- application_management: compañías, usuarios, aplicaciones, módulos, permisos, grupos y etiquetas (lo heredado).
- plataforma: configuración de integración de las aplicaciones, SSO por compañía, sesiones de refresco y
  configuración de embebido (lo nuevo).
Genera un diagrama erDiagram en Mermaid con todas las tablas, sus atributos, tipos, PK, FK, UK y una nota corta para
cada columna con reglas especiales (por ejemplo, "status NULL = activa" o "email se compara en minúsculas").
Respeta los nombres reales de tablas y columnas.
```

**Prompt 2:**

```
Ahora escribe la sección "3.2. Descripción de entidades principales". Para cada entidad incluye: su propósito en una
frase, una tabla "Atributo / Tipo / Restricciones / Descripción" y una lista de relaciones. Documenta también las
reglas que no se ven en el diagrama: unicidad del correo sin distinguir mayúsculas, unicidad del nombre de grupo
dentro de la compañía, borrado lógico en lugar de físico, campos de auditoría last_modified_date y
last_modified_user, y cómo se calcula el perfil de acceso de un usuario (módulos, permisos y etiquetas) a partir de
sus grupos.
```

**Prompt 3:**

```
Revisa el modelo con ojo crítico:
1. ¿Hay inconsistencias entre las tablas heredadas y las nuevas (tipos de PK, nulos que deberían ser NOT NULL,
   campos booleanos con NULL como valor de negocio, metadata JSON guardado como text)?
2. ¿Qué índices necesita la consulta de acceso del home, que debe responder en una sola petición?
3. ¿Cómo guardamos el token de refresco y el secreto de las aplicaciones para que no se puedan recuperar si se filtra
   la base de datos?
Propón los cambios, pero sin romper la compatibilidad con la Plataforma anterior durante la migración, y actualiza
el diagrama y las tablas.
```

---

### 4. Especificación de la API

**Prompt 1:**

```
Actúa como diseñador de APIs REST. Escribe la especificación OpenAPI 3.1 en YAML de los tres endpoints más
importantes de Plataforma, con base /api/v1:
1. POST /auth/sso: recibe el idToken de Microsoft Entra ID, lo valida y devuelve un accessToken JWT de 15 minutos;
   el token de refresco va en una cookie HttpOnly.
2. GET /companies/{companyId}/me/applications: devuelve las aplicaciones a las que el usuario tiene acceso en el
   home de esa compañía.
3. POST /companies/{companyId}/applications/{applicationCode}/embed/token: devuelve un token por usuario para abrir
   una microapp de DronaHQ embebida.
Incluye esquemas reutilizables en components, seguridad bearerAuth y las respuestas de error con un formato común
(400, 401, 403, 404, 409, 429).
```

**Prompt 2:**

```
Para cada uno de los tres endpoints escribe la sección "4.2. Ejemplos de petición y respuesta": un ejemplo curl con
cabeceras reales, el JSON de una respuesta exitosa y el de al menos un error relevante. Por ejemplo:
- SSO con la compañía desactivada o con el SSO deshabilitado.
- Home pidiendo una compañía a la que el usuario no pertenece.
- Token de embebido para una aplicación en borrador o sin acceso.
Usa datos de ejemplo verosímiles (UUIDs, códigos de aplicación en kebab-case) y que coincidan con el modelo de datos.
```

**Prompt 3:**

```
Revisa la especificación completa:
- Que sea OpenAPI 3.1 válido.
- Que los nombres de los campos coincidan con las entidades del documento 3 de modelo de datos.
- Que ninguna respuesta exponga datos sensibles (secretos de aplicaciones, hash del token de refresco).
- Que los códigos HTTP sean coherentes con las reglas de seguridad del documento 2.5 (por ejemplo, 404 en lugar de
  403 para no revelar compañías ajenas).
Corrige lo que encuentres y explícame cada cambio en una línea.
```

---

### 5. Historias de Usuario

**Prompt 1:**

```
Actúa como product owner experto en metodologías ágiles. A partir de la descripción del producto (documento 1) y del
modelo de datos (documento 3), escribe las 3 historias de usuario principales de Plataforma. Deben seguir el
recorrido completo del producto:
- HU-01: Fourier incorpora sus aplicaciones.
- HU-02: cada compañía organiza a su gente y sus accesos.
- HU-03: cada persona entra una sola vez y encuentra sus aplicaciones.
Usa el formato "Como / quiero / para" y, para cada una, las secciones "Necesidad", "Criterios de aceptación" y
"Fuera de alcance". Escríbelas en lenguaje de negocio, sin detalles técnicos.
```

**Prompt 2:**

```
Revisa los criterios de aceptación de las tres historias con los criterios INVEST. Asegúrate de que cada criterio sea
verificable y que cubra las reglas de negocio clave:
- Aplicaciones en borrador hasta completar el asistente de conexión.
- Ver quién usa un módulo antes de desactivarlo.
- Dos niveles de administración.
- Carga masiva de usuarios.
- SSO obligatorio cuando la compañía lo tiene activo.
- Bloqueo de ingreso si la compañía está desactivada.
- Aislamiento de los datos por compañía.
Si alguna historia es demasiado grande, dime cómo la dividirías, pero no la dividas en el documento.
```

**Prompt 3:**

```
Escribe una introducción corta que explique cómo se relacionan las tres historias, y al final una sección
"Siguiente paso" que conecte las historias con los tickets de trabajo del documento 6.
Reescribe todo con un tono claro y directo, en frases cortas, para que lo pueda leer alguien del negocio que no
conoce el proyecto.
```

---

### 6. Tickets de Trabajo

**Prompt 1:**

```
Actúa como tech lead. A partir de las historias de usuario del documento 5, escribe 3 tickets de trabajo, uno por
capa:
- TK-01 · Base de datos: modelo de compañías, usuarios, aplicaciones y accesos (HU-02, base de HU-01 y HU-03).
- TK-02 · Backend: API para registrar y conectar aplicaciones (HU-01).
- TK-03 · Frontend: pantalla de ingreso con Microsoft y home de aplicaciones (HU-03).
Empieza con una tabla resumen (ticket, capa, historia, estimación en puntos, prioridad) y el orden sugerido de
ejecución. Explica que TK-02 y TK-03 pueden avanzar en paralelo contra una API simulada que respete el contrato
OpenAPI.
```

**Prompt 2:**

```
Desarrolla cada ticket con esta plantilla:
- Tabla de metadatos: tipo, historia, estimación, prioridad y dependencias.
- Objetivo.
- Qué hay que hacer: pasos numerados y concretos.
- Reglas.
- Criterios de aceptación: verificables.
- Pruebas.
En TK-01 incluye una tabla de entidades con sus datos y relaciones, las migraciones versionadas, las restricciones,
los índices de la consulta de acceso, los campos de auditoría y los datos de prueba. En TK-02, el asistente de
conexión en 4 pasos, la prueba de conexión y la generación de credenciales mostradas una sola vez. En TK-03, MSAL,
manejo de errores (compañía desactivada, sin aplicaciones), accesibilidad y tema claro/oscuro.
```

**Prompt 3:**

```
Revisa los tres tickets como si fueras el desarrollador que los va a tomar mañana:
- ¿Tengo todo lo necesario para empezar sin preguntar?
- ¿Las estimaciones son realistas?
- ¿Los criterios de aceptación coinciden con los de las historias de usuario y con los endpoints del documento 4?
Señala ambigüedades y huecos, corrígelos en el documento y asegúrate de que cada ticket se pueda cerrar con una sola
pull request.
```

---

### 7. Pull Requests

**Prompt 1:**

**Prompt 2:**


**Prompt 3:**

