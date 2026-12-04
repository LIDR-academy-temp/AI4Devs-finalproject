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

Los prompts se han usado con **Claude Code** y están copiados tal como se escribieron. El producto está documentado y todas las épicas del MVP están especificadas con OpenSpec, pero todavía no hay funcionalidad implementada. Por eso las secciones que dependen del código, como las pull requests, siguen pendientes.

---

## 1. Descripción general del producto

**Prompt 1:** arranque del producto.

> Vamos a crear una aplicación web con open-spec, de momento no tenemos codigo ni stack elegido.
> Debe tener un frontend y un backend separados en sus carpetas. Vamos a definir un PRD del mvp que vamos a guardar en docs/prd en la raiz del proyecto.Revisa el archivo readme.md la sección 1. Descripción general del producto y 1.1, este contiene una descripción del proyecto y de que va.
> Quédate a nivel de producto.
> Una sola ronda.
> Hazme las 5 preguntas sobre el producto, no asumas; pregunta.

**Resultado:** el asistente preguntó antes de escribir. Las respuestas fijaron cómo se descubren las inmersiones, los «me gusta» y favoritos, cómo se comparten, los datos de una inmersión, el registro, los roles y los idiomas. Después se consolidaron en [`docs/prd/alcance-mvp.md`](docs/prd/alcance-mvp.md) (problema, usuarios, propuesta de valor, alcance y NO-alcance), para que no dependieran de la conversación.

**Prompt 2:** redacción del PRD.

> Lee @docs/prd/alcance-mvp.md.
> Redacta un PRD de MVP para Scubalogalog en docs/prd/scubalog-mvp.md. Estructura: 1) Problema y contexto, 2) Usuarios y jobs-to-be-done, 3) Propuesta de valor, 4) Alcance / Fuera de alcance, 5) Épicas del MVP: escribe las épicas necesarias numeradas con el formato E1, 6) Requisitos funcionales a nivel producto (numerados, RF-1...; el qué debe hacer el sistema, NO endpoints ni tablas ni modelo de datos), 7) Requisitos no funcionales, 8) Restricciones, 9) Métricas de éxito. Sé concreto y testable. No incluyas diseño técnico (ER, arquitectura, diagramas C4): esto es producto. No inventes cifras de mercado; si algo es supuesto, márcalo como [SUPUESTO].

**Resultado:** [`docs/prd/scubalog-mvp.md`](docs/prd/scubalog-mvp.md), con épicas y requisitos numerados que usa el resto de la documentación.

**Prompt 3:** revisión adversarial del PRD.

> Ahora cambia de sombrero: sé un revisor de producto adversarial. Lee el PRD que acabas de escribir y atácalo. ¿Qué requisitos son ambiguos o no testables? ¿Qué supuesto, si es falso, tumba el MVP entero? ¿Dónde hay scope creep escondido? ¿Qué métrica de éxito no se puede medir de verdad? Prioriza por riesgo.

**Resultado:** una lista de problemas priorizada por riesgo. Los puntos se decidieron después con el asistente y se resolvieron los supuestos pendientes del PRD.

---

## 2. Arquitectura del Sistema

### **2.1. Diagrama de arquitectura:**

**Prompt 1:** documentación de la arquitectura en el readme.

> corrige el 0.3 y rellena las secciones 2, 3 y 4

**Resultado:** las secciones 2, 3 y 4 de [`readme.md`](readme.md), redactadas a partir de los `design.md` de los cambios de OpenSpec. Incluyen un diagrama de arquitectura en mermaid con su patrón, beneficios y sacrificios. En cada apartado se distingue lo implementado (la base técnica) de lo que solo está diseñado.

**Prompt 2:** corrección de los diagramas.

> los diagramas no se ven correctamente en el preview del md

**Resultado:** el asistente comprobó los tres diagramas con el analizador oficial de mermaid antes de cambiar nada. Eran correctos: el problema era que el visor de Markdown del editor no dibuja mermaid. Recomendó una extensión para el editor y recordó que GitHub sí los dibuja, así que no hubo que tocar el readme.

### **2.2. Descripción de componentes principales:**

**Prompt 1:** elección del stack.

> vamos a elegir el stack

**Resultado:** se acordaron las tecnologías de cada capa (frontend, backend, datos, autenticación, correo, imágenes, mapas, pruebas y herramientas). Están recogidas en la sección «Stack» de [`AGENTS.md`](AGENTS.md).

**Prompt 2:** requisitos del acceso con Google, antes de especificarlo.

> para el registro con google que se necesita?

**Resultado:** el asistente explicó qué hace falta: un proyecto en Google Cloud, un cliente OAuth con su dirección de vuelta (`http://localhost:3000/api/auth/google/callback` en local) y el secreto fuera del repositorio. Con eso se especificó el cambio `add-google-sign-in` (Passport con `state` y PKCE).

**Prompt 3:** decisión sobre una pieza del stack que estaba pendiente.

> El proveedor de correo sera google smtp gratuito

**Resultado:** el correo pasó a enviarse por el SMTP gratuito de Gmail con Nodemailer y una contraseña de aplicación. En desarrollo y en las pruebas se escribe en el log. Se reflejó en el diseño de `add-account-management` (variables `MAIL_TRANSPORT`, `SMTP_*` y `MAIL_FROM`) y en el stack de `AGENTS.md`, donde dejó de estar pendiente.

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

**Prompt 1:** contexto del proyecto para el asistente.

> Crea el AGENTS.md para tu setup

**Resultado:** [`AGENTS.md`](AGENTS.md), con las fuentes de verdad, la forma de trabajar, el flujo de OpenSpec, la estructura del repositorio y las reglas de producto que no se pueden romper.

**Prompt 2:** límite a la autonomía del asistente.

> no hacer nunca commit

**Resultado:** regla en `AGENTS.md`: el asistente no hace commit ni push por su cuenta.

**Prompt 3:** flujo de commits.

> crea un skill para hacer commit y especifica que el mensaje del commit tiene que seguir conventional commits

**Resultado:** skill [`/commit`](.claude/skills/commit/SKILL.md), que propone ficheros y mensaje en formato Conventional Commits, busca secretos y espera confirmación. Es la única vía por la que el asistente crea commits.

### **2.4. Infraestructura y despliegue**

**Prompt 1:** almacenamiento de las imágenes.

> el almacenamiento de imágenes en local de momento

**Resultado:** las imágenes se guardan en el disco del backend, detrás de una capa propia para poder cambiar de almacenamiento. El despliegue sigue sin decidir y necesitará disco persistente.

**Prompt 2:** propuesta de la base técnica.

> acepto la excepción, prepara la propuesta de la base técnica

**Resultado:** antes, a la pregunta «que falta en el proyecto para empazar con openspec?», el asistente revisó la configuración y las herramientas instaladas. Propuso empezar por una base técnica sin funcionalidad y avisó de que no cubría ningún `RF-…`, como pide `AGENTS.md`. Aceptada esa excepción, preparó el cambio `add-technical-foundation`: workspace de pnpm con `frontend/` y `backend/`, PostgreSQL en Docker Compose, Prisma, lint, pruebas y comprobación de estado. Justificó cada versión que no era la más nueva (TypeScript 6, Prisma 7.10, ESLint 9).

**Prompt 3:** implementación de la base técnica.

> apruebo la propuesta, aplícala

**Resultado:** la base técnica implementada y `pnpm verify` sin errores, también en una copia limpia del repositorio. El asistente dejó sin marcar la única tarea que no había podido comprobar del todo (arrancar con `pnpm dev`) hasta que el usuario la probó. También documentó lo que había encontrado: Docker solo funciona dentro de WSL, y Jest necesita una opción experimental de Node con NestJS 12.

### **2.5. Seguridad**

**Prompt 1:** caducidad de la sesión.

> la session caduca a las 2 horas de inactividad

**Resultado:** la regla quedó en el requisito RF-5 del PRD.

**Prompt 2:** efecto del bloqueo sobre una sesión abierta.

> 1. cierra la sessión a un usuario bloqueado

**Resultado:** respuesta a una pregunta del asistente; la regla quedó en el requisito RF-8 del PRD.

**Prompt 3:** longitud de la contraseña, corregida tras la recomendación del asistente.

> supuesto 2. máximo contraseña 12 caracteres

> mínimo 8 máximo 64

**Resultado:** ante el primer prompt, el asistente recomendó no limitar la contraseña a 12 caracteres, porque impide usar frases de contraseña y gestores de contraseñas y va contra la guía NIST SP 800-63B. Se decidió de 8 a 64 caracteres, y se actualizaron la especificación de `add-email-auth` y los criterios de HU-01 y HU-09.

### **2.6. Tests**

**Prompt 1:** verificación de la base técnica contra su especificación.

> sí, lanza la verificación

**Resultado:** el asistente comparó lo implementado con las especificaciones del cambio y encontró tres avisos: la página de dirección inexistente salía siempre en inglés, un texto que faltaba en los ficheros de idioma no hacía fallar nada y el lint dejaba pasar textos sin traducir en condiciones y atributos.

**Prompt 2:** corrección de los hallazgos.

> corrigelos

**Resultado:** páginas de error traducidas, comprobación de tipos de los textos con next-intl y una regla de ESLint propia (`no-untranslated-text`) con su prueba de 21 casos. La base técnica quedó con 30 de 30 tareas, `pnpm verify` sin errores y 102 pruebas en navegador. Después se archivó con «sí, archívalo».

Para el resto de funcionalidades, cada cambio de OpenSpec define en su `tasks.md` cómo se verifica cada tarea (Jest, Vitest, Playwright y axe).

---

### 3. Modelo de Datos

**Prompt 1:** primera especificación técnica, donde nace el modelo de datos.

> sí, lanza la propuesta de E1-a

**Resultado:** el cambio `add-email-auth`, con propuesta, especificaciones, diseño y tareas. Su diseño define las primeras tablas (`User`, `Session` y `LoginThrottle`). Cada épica posterior añadió las suyas a partir de lo anterior, hasta las 11 tablas del MVP.

**Prompt 2:** decisión que cambió el modelo, como respuesta a un supuesto del asistente.

> supuesto 1 que se vea como se escribio

**Resultado:** el nombre de usuario se muestra tal como se escribió, pero es único sin distinguir mayúsculas. Por eso `User` guarda `username` tal cual y `usernameKey` en minúsculas con la restricción `UNIQUE`.

**Prompt 3:** el modelo en el readme.

> corrige el 0.3 y rellena las secciones 2, 3 y 4

**Resultado:** el diagrama entidad-relación en mermaid con las claves y restricciones de las 11 tablas, y la descripción de cada entidad, reunidos desde los diseños de los 13 cambios.

---

### 4. Especificación de la API

**Prompt 1:** la API en el readme.

> corrige el 0.3 y rellena las secciones 2, 3 y 4

**Resultado:** tres rutas del ciclo principal en OpenAPI 3.1 (`POST /api/dives`, `GET /api/feed` y `POST /api/dives/{id}/share`), con ejemplos. El asistente comprobó que el YAML se lee sin errores. Al no estar fijado en los diseños el formato del cuerpo de los errores, lo marcó como supuesto.

**Prompt 2:** corrección derivada de esa revisión.

> sí, arregla los dos puntos

**Resultado:** el formato de los errores (`{ code, fields?, reason? }`) quedó fijado para toda la API en el diseño de `add-email-auth`, con una tarea para un filtro de excepciones global que nunca devuelve mensajes ni trazas internas. Se aprovechó para quitar los «pies de foto», que el PRD deja fuera del MVP, de la especificación de idiomas y de HU-71.

---

### 5. Historias de Usuario

**Prompt 1:** descomposición de las épicas.

> Lee @docs/prd/scubalog-mvp.md.
> Descompón las épicas en historias de usuario.
> Cada historia en formato "Como \<rol>, quiero \<acción> para \<beneficio>".
> Aplica INVEST: pequeñas, testables. NO escribas criterios todavía, solo el listado.
> Valida cada historia contra el alcance del PRD: si alguna se sale del MVP, márcala explícitamente como "fuera de alcance MVP" en vez de colarla.

**Resultado:** [`docs/prd/historias-usuario.md`](docs/prd/historias-usuario.md), con las historias del MVP (`HU-…`, 79 en la versión actual) separadas de las que quedan fuera (`FA-…`).

**Prompt 2:** criterios de aceptación, usado primero con la épica E1 y repetido con las demás.

> Para cada historia de la epica E1 .
>
> Escribe sus criterios de aceptación en formato Given/When/Then.
> Reglas MUY importantes:
> - Un criterio de historia es una REGLA DE NEGOCIO observable: qué es verdad para el usuario. NO uses endpoints, status codes ni nombres de campo internos (nada de "PATCH /tasks/:id", "422", "isOverdue"). Ese detalle técnico es de la fase de implementación, no de aquí.
> - Incluye el camino feliz Y los edge cases / errores que se me puedan olvidar.
> - Marca los criterios que propongas tú para mi revisión.
>
> Guarda cada hstoria en su archivo independiente con el número de historia y una pequeña descripcion (que no sean muy largos)

**Resultado:** un fichero por historia en [`docs/backlog/`](docs/backlog/README.md). Los criterios propuestos por el asistente se marcaron aparte y se revisaron historia a historia; al terminar las nueve épicas suman 788 criterios y no queda ninguno pendiente.

**Prompt 3:** corrección y ampliación durante la revisión.

> CA-6 como recomiendas, añade mostrar contraseña y aprueba el resto

**Resultado:** además de decidir sobre los criterios propuestos, se añadió uno que faltaba: poder mostrar la contraseña al escribirla (HU-01, CA-11).

---

### 6. Tickets de Trabajo

El trabajo técnico está organizado en 13 cambios de OpenSpec, uno o varios por épica. Cada uno tiene su `tasks.md` con las tareas y la forma de verificar cada una, que hacen de tickets.

**Prompt 1:** estructura del backlog.

> vamos a construir el backlog, en docs/backlog crea una carpeta para cada epica

**Resultado:** nueve carpetas, una por épica, cada una con un índice de sus historias.

**Prompt 2:** arranque de la especificación técnica.

> sí, lanza la propuesta de E1-a

**Resultado:** el primer cambio, `add-email-auth`, con sus 34 tareas. Después se repitió épica por épica, revisando las decisiones y los supuestos de cada propuesta antes de seguir («las decisiones son correctas, sigue con E2»). El resultado son 13 cambios y 253 tareas, todos válidos con `openspec validate --strict`.

**Prompt 3:** límite del alcance de la fase.

> en esta fase solo definiremos las specs

**Resultado:** el asistente dejó de ofrecer la implementación y lo guardó en su memoria para las siguientes sesiones. Todos los cambios se propusieron sin tocar el código del producto.

---

### 7. Pull Requests

**Prompt 1:** descripción de la primera pull request.

> prepara el título y la descripción de la PR

**Resultado:** el asistente revisó los 17 commits de la rama frente a `main` y redactó el título y la descripción: resumen, qué incluye cada bloque (producto, base técnica, especificaciones y entregables), cómo probarlo y qué queda pendiente. No creó la pull request: la abrió el usuario, y quedó como la [#31](https://github.com/LIDR-academy-temp/AI4Devs-finalproject/pull/31).
