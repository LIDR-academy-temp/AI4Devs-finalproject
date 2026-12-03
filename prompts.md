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

Los prompts se han usado con **Claude Code** y están copiados tal como se escribieron. El proyecto está en fase de documentación de producto, así que las secciones que dependen del diseño técnico o del código siguen pendientes.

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

_Pendiente: todavía no se ha trabajado esta fase._

**Prompt 1:**

**Prompt 2:**

**Prompt 3:**

### **2.2. Descripción de componentes principales:**

**Prompt 1:** elección del stack.

> vamos a elegir el stack

**Resultado:** se acordaron las tecnologías de cada capa (frontend, backend, datos, autenticación, correo, imágenes, mapas, pruebas y herramientas). Están recogidas en la sección «Stack» de [`AGENTS.md`](AGENTS.md).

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

### **2.5. Seguridad**

**Prompt 1:** caducidad de la sesión.

> la session caduca a las 2 horas de inactividad

**Resultado:** la regla quedó en el requisito RF-5 del PRD.

**Prompt 2:** efecto del bloqueo sobre una sesión abierta.

> 1. cierra la sessión a un usuario bloqueado

**Resultado:** respuesta a una pregunta del asistente; la regla quedó en el requisito RF-8 del PRD.

### **2.6. Tests**

_Pendiente: todavía no se ha trabajado esta fase._

**Prompt 1:**

**Prompt 2:**

**Prompt 3:**

---

### 3. Modelo de Datos

_Pendiente: todavía no se ha trabajado esta fase._

**Prompt 1:**

**Prompt 2:**

**Prompt 3:**

---

### 4. Especificación de la API

_Pendiente: todavía no se ha trabajado esta fase._

**Prompt 1:**

**Prompt 2:**

**Prompt 3:**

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

Todavía no hay tickets técnicos. El único trabajo hecho en esta fase es la organización del backlog.

**Prompt 1:** estructura del backlog.

> vamos a construir el backlog, en docs/backlog crea una carpeta para cada epica

**Resultado:** nueve carpetas, una por épica, cada una con un índice de sus historias.

---

### 7. Pull Requests

_Pendiente: todavía no se ha trabajado esta fase._

**Prompt 1:**

**Prompt 2:**

**Prompt 3:**
