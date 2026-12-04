# 1. Descripción general del producto

## 1.1. Objetivo

**RaízA3** ayuda a equipos de **cualquier rubro** (software, industria, agro, gestión y servicios) a resolver problemas con el método **A3 de Lean**: definir bien el problema, medir el punto de partida, encontrar la causa raíz, aplicar contramedidas y verificar con datos que la mejora funcionó. También sirve para tratar las **no conformidades** de un sistema de gestión ISO.

### El problema

Cuando un equipo detecta un problema, lo habitual es saltar directo a una solución ("pongamos una regla", "compremos otra máquina", "cambiemos de herramienta"). Pasa en todos los rubros:

| Rubro | Ejemplo de problema |
|---|---|
| Software | "Los PRs tardan 3 días en revisarse" |
| Industria | "El scrap de la línea de envasado subió al 6 %" |
| Agro | "Las pérdidas de grano en poscosecha superan el 4 %" |
| Gestión y servicios | "Aumentaron los reclamos por demoras en las entregas" |
| Sistema de gestión ISO | "Auditoría interna: equipos de medición sin calibración vigente" |

Saltar a la solución tiene tres consecuencias:

1. **No se mide el punto de partida**, así que después no se puede saber si la solución funcionó.
2. **Se ataca el síntoma y no la causa**, y el problema vuelve.
3. **Se culpa a personas** ("fue un descuido") en lugar de mejorar el sistema.

En los sistemas de gestión ISO el problema se agrava: la acción correctiva de una no conformidad suele quedarse en corregir el síntoma, sin análisis de causa ni verificación de eficacia, y la no conformidad vuelve a aparecer en la siguiente auditoría.

El A3 resuelve esto, pero en papel o en Excel nadie controla que se complete bien y se abandona a mitad de camino.

### La propuesta de valor

| Para quién | Qué obtiene |
|---|---|
| **Equipo** (autor): desarrollo, producción, administración, campo | Una guía paso a paso que impide saltear lo importante, y un coach que hace las preguntas que haría un experto Lean, con ejemplos de su propio rubro |
| **Líder, coach Lean o responsable de calidad** (facilitador) | A3 bien construidos para revisar, con reglas que garantizan la calidad mínima y un cierre que solo él aprueba |
| **Responsable de un sistema de gestión ISO** | Acciones correctivas con análisis de causa, corrección inmediata y eficacia verificada, documentadas y listas para mostrar en una auditoría |
| **La organización** | Mejoras verificadas con datos y un historial de problemas resueltos que se puede consultar |

### Indicadores de éxito del producto

| Indicador | Qué mide |
|---|---|
| % de A3 que llegan a Seguimiento | Si la guía logra que los equipos no abandonen el A3 |
| % de A3 cerrados con el resultado medido | Si las mejoras se verifican con datos |
| Tasa de aceptación de observaciones del coach | Si las preguntas del coach son útiles |
| Observaciones de "culpa a una persona" por A3, a lo largo del tiempo | Si el equipo adopta una cultura sin culpables |
| % de no conformidades cerradas con eficacia verificada | Si las acciones correctivas se completan de verdad |
| No conformidades que se repiten sobre el mismo requisito | Si se está atacando la causa y no solo el síntoma |

## 1.2. Características y funcionalidades principales

Las prioridades (P1, P2, P3) se explican en la ficha del proyecto (doc 0). P1 es imprescindible, P2 es el núcleo de IA y P3 se hace si hay tiempo.

### F1. Cuenta y equipos (P1)

- **Inicio de sesión** con email y contraseña.
- **Crear un equipo** y elegir su **rubro** (Software · Industria y agro · Gestión, servicios y sistemas de gestión). El rubro define las categorías de Ishikawa, las plantillas sugeridas y el contexto del coach.
- Generar un **código de invitación** con vencimiento. No se envían emails.
- **Unirse a un equipo** ingresando el código.
- **Roles por A3:**
  - **Autor:** crea y completa el A3.
  - **Facilitador:** revisa y aprueba el cierre.
  - Un mismo usuario puede ser autor en un A3 y facilitador en otro, pero **nadie puede facilitar su propio A3**.

### F2. Gestión del A3 (P1)

- **Listado** de los A3 del equipo, con filtro por estado.
- **Crear** un A3 desde cero o **a partir de una plantilla** de ejemplo, eligiendo su **tipo**:
  - **Mejora:** un problema o una oportunidad de mejora del proceso.
  - **No conformidad:** el incumplimiento de un requisito de un sistema de gestión (ver más abajo).
- **Editor por secciones** con **guardado automático**:

| # | Sección | Fase PDCA | Qué se completa |
|---|---|---|---|
| 1 | Antecedentes | Planificar | Por qué importa el problema y a quién afecta |
| 2 | Situación actual | Planificar | Hechos y datos, con al menos una métrica de línea base |
| 3 | Objetivo | Planificar | Qué se quiere lograr, con métrica, valor objetivo y fecha |
| 4 | Análisis de causa raíz | Planificar | 5 porqués e Ishikawa |
| 5 | Contramedidas | Planificar | Acciones vinculadas a una o más causas raíz |
| 6 | Plan de implementación | Hacer | Qué se hace, quién lo hace y para cuándo |
| 7 | Seguimiento | Verificar / Actuar | Resultado medido y decisión: estandarizar o volver a iterar |

- **Ciclo de vida PDCA con reglas.** El A3 pasa por estos estados:

```mermaid
stateDiagram-v2
    [*] --> Borrador
    Borrador --> Analisis: secciones 1 a 3 completas
    Analisis --> Implementacion: causas raíz y contramedidas vinculadas
    Implementacion --> Seguimiento: al menos una acción completada
    Seguimiento --> Cerrado: resultado medido + aprobación del facilitador
    Cerrado --> [*]
```

| Transición | Condiciones que verifica el sistema |
|---|---|
| Borrador → Análisis | Antecedentes completos · situación actual con al menos una métrica con línea base · objetivo con métrica, valor objetivo y fecha futura |
| Análisis → Implementación | Al menos una causa raíz marcada · cada contramedida vinculada a una causa raíz · cada acción del plan con responsable y fecha |
| Implementación → Seguimiento | Al menos una acción del plan completada |
| Seguimiento → Cerrado | Resultado registrado en cada métrica · decisión de cierre tomada · lo ejecuta el facilitador, que no puede ser el autor |

Cada cambio de estado queda en un **historial** con usuario y fecha.

Si una condición no se cumple, el sistema **no avanza** y muestra **la lista completa de lo que falta**. Por ejemplo: *"El objetivo no tiene fecha límite"* y *"La contramedida 'Turnos de revisión' no se vincula a ninguna causa raíz"*.

#### A3 de No conformidad (P2)

Pensado para la acción correctiva de un sistema de gestión (ISO 9001, ISO 14001, ISO 45001 u otro). Usa las mismas 7 secciones y suma estos datos:

| Dato | Ejemplo |
|---|---|
| **Origen** | Auditoría interna · auditoría externa · reclamo de cliente · proceso · proveedor |
| **Norma y requisito** | "ISO 9001 – 7.1.5" (solo el número de cláusula, nunca el texto de la norma) |
| **Corrección inmediata** | "Se retiraron de uso los 3 calibres vencidos y se reinspeccionó el lote 2231" |
| **Verificación de eficacia** | Quién la verificó, cuándo y con qué evidencia ("Auditoría de seguimiento del 15/03: 0 equipos vencidos") |

Reglas adicionales:

| Transición | Condición extra para una No conformidad |
|---|---|
| Borrador → Análisis | Origen, norma, requisito y corrección inmediata (con su fecha) registrados |
| Seguimiento → Cerrado | Verificación de eficacia registrada (responsable, fecha y evidencia) |

Correspondencia con los pasos de la acción correctiva (cláusula 10.2 de ISO 9001, 14001 y 45001):

| Paso de la acción correctiva | Dónde lo cubre RaízA3 |
|---|---|
| Reaccionar: controlar y corregir la no conformidad, y hacer frente a las consecuencias | Corrección inmediata |
| Revisar y analizar la no conformidad | Antecedentes y situación actual |
| Determinar sus causas | 5 porqués e Ishikawa |
| Determinar si existen no conformidades similares | A3 similares del equipo (P3) |
| Implementar las acciones necesarias | Contramedidas y plan de implementación |
| Revisar la eficacia de las acciones | Seguimiento y verificación de eficacia |
| Conservar información documentada | El A3 completo con su historial y la vista de impresión |

> RaízA3 no certifica ni reemplaza un sistema de gestión: ayuda a hacer y documentar bien la acción correctiva.

### F3. Análisis de causa raíz (P1)

- **5 porqués:** de 1 a 3 cadenas por A3, cada una con hasta 5 niveles. En cada cadena se marca qué porqué es la causa raíz.
- **Ishikawa con las categorías del rubro del equipo.** Las causas se muestran como tarjetas agrupadas por categoría, y cualquiera se puede marcar como causa raíz.

| Preset de rubro | Categorías |
|---|---|
| **Software** | Proceso · Personas · Herramientas · Código/Arquitectura · Requisitos · Medición · Entorno |
| **Industria y agro** (6M) | Método · Mano de obra · Máquina · Material · Medición · Medio ambiente |
| **Gestión, servicios y sistemas de gestión** | Políticas · Procedimientos · Personas · Instalaciones · Sistemas e información · Clientes y proveedores · Medición |

- Las causas raíz de las dos técnicas quedan disponibles para vincularlas a las contramedidas.

### F4. Métricas (P1)

- Cada métrica tiene **nombre, unidad, sentido** (menor es mejor, o mayor es mejor), **línea base, objetivo y resultado**.
- Ejemplo: *"Horas hasta la primera revisión de un PR"* — línea base 52, objetivo 24, resultado 19.
- En Seguimiento, un gráfico compara **antes, objetivo y después**, y marca si se alcanzó el objetivo.

### F5. Coach IA (P2)

- Botón **"Pedir revisión"** en tres secciones: **situación actual, objetivo y causa raíz**.
- El coach devuelve una lista de **observaciones**. Cada una tiene tipo, severidad, un mensaje y una pregunta para que la persona piense.

| Sección | Qué detecta el coach | Ejemplo de observación |
|---|---|---|
| Situación actual | Opiniones en lugar de hechos · falta de métricas · una solución disfrazada de problema | *"Esto describe una solución ('necesitamos más revisores'), no la situación. ¿Qué pasa hoy, con datos?"* |
| Objetivo | Falta de métrica, de valor objetivo o de fecha · un objetivo que en realidad es una tarea | *"'Implementar turnos de revisión' es una acción, no un objetivo. ¿Qué indicador querés mover y hasta dónde?"* |
| Causa raíz | Porqués repetidos o circulares · saltos lógicos · porqués que culpan a personas · síntomas tomados como causa raíz | *"El 3.er porqué dice 'el revisor se olvidó'. ¿Qué del sistema permitió que el olvido pasara inadvertido?"* |

- **Contexto de rubro:** los controles del método son los mismos para todos, pero el coach usa el vocabulario y los ejemplos del rubro del equipo. En industria pregunta por "scrap por turno"; en software, por "horas hasta la primera revisión". En un A3 de No conformidad, además, distingue la corrección inmediata de la acción correctiva.
- Cada observación se **acepta** o se **descarta**. El coach **nunca escribe en el A3**: lo hace la persona.
- Si la sección no cambió desde la última revisión, se devuelve la revisión anterior sin volver a llamar al modelo.
- **Modo demo:** con el proveedor de IA simulado, el coach responde con observaciones predefinidas, sin API key y sin costo.

### F6. A3 similares (P3)

- Al guardar la situación actual, el sistema muestra hasta **3 A3 del mismo equipo** con similitud **≥ 0,75**, junto con sus contramedidas y si alcanzaron el objetivo.
- Nunca se muestran A3 de otros equipos.
- En un A3 de No conformidad, esto ayuda a cumplir el paso de la acción correctiva que pide determinar si existen no conformidades similares.

### F7. Vista de impresión (P2)

- El A3 completo en **una hoja apaisada**, el formato clásico. Se imprime o se guarda como PDF desde el navegador.

### F8. Plantillas de ejemplo (P1)

Seis A3 completos de distintos rubros:

| # | Plantilla | Rubro | Tipo |
|---|---|---|---|
| 1 | PRs que tardan en revisarse | Software | Mejora |
| 2 | Bugs que llegan a producción | Software | Mejora |
| 3 | Scrap elevado en la línea de envasado | Industria y agro | Mejora |
| 4 | Pérdidas de grano en poscosecha | Industria y agro | Mejora |
| 5 | Reclamos por demoras en las entregas | Gestión, servicios y sistemas de gestión | Mejora |
| 6 | Equipos de medición sin calibración vigente (auditoría interna, ISO 9001 – 7.1.5) | Gestión, servicios y sistemas de gestión | No conformidad |

Al crear un A3 se sugieren primero las plantillas del rubro del equipo, pero todas están disponibles. Sirven para aprender el método, para la demo y como base para la búsqueda de similares.

## 1.3. Diseño y experiencia de usuario

### Principios de diseño

1. **Guiar, no bloquear sin explicar.** Cada vez que algo impide avanzar, el sistema dice qué falta y en qué sección.
2. **Preguntar, no responder.** El coach plantea preguntas, para que el aprendizaje del método quede en el equipo.
3. **Una hoja, como el A3 original.** La vista de impresión respeta el formato de una sola página.
4. **Nunca perder trabajo.** Guardado automático en cada cambio.

### Mapa de pantallas

| Ruta | Pantalla | Contenido |
|---|---|---|
| `/login` | Inicio de sesión | Email y contraseña · acceso al modo demo |
| `/equipos` | Mis equipos | Lista de equipos · crear equipo eligiendo su rubro · unirse con código · generar código de invitación |
| `/equipos/:id/a3` | Listado de A3 | Tarjetas por A3 con tipo (Mejora o No conformidad), estado PDCA, autor, facilitador y fecha · filtros por estado y tipo · botón "Nuevo A3" |
| `/equipos/:id/a3/nuevo` | Nuevo A3 | Elegir el tipo · empezar desde cero o desde una plantilla (primero las del rubro) · en No conformidad, cargar origen, norma y requisito |
| `/a3/:id` | Editor del A3 | Las 7 secciones como pasos · indicador de estado · panel del coach · botón para avanzar de estado |
| `/a3/:id/imprimir` | Vista de impresión | El A3 en una hoja apaisada |

### Flujo principal del usuario

```mermaid
flowchart LR
    A[Inicia sesión] --> B[Elige un equipo]
    B --> C[Crea un A3<br/>desde cero o plantilla]
    C --> D[Completa secciones 1 a 3]
    D --> E{Pide revisión<br/>al coach}
    E --> F[Acepta o descarta<br/>observaciones]
    F --> G[Avanza a Análisis]
    G --> H[5 porqués + Ishikawa<br/>y contramedidas]
    H --> I[Plan de implementación]
    I --> J[Seguimiento:<br/>registra resultados]
    J --> K[El facilitador cierra el A3]
```

### Boceto del editor

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ RaízA3  ›  Equipo Plataforma  ›  "PRs que tardan en revisarse"      [Imprimir]│
├──────────────────────────────────────────────────────────────────────────────┤
│ Estado: ● Borrador ─ ○ Análisis ─ ○ Implementación ─ ○ Seguimiento ─ ○ Cerrado│
├───────────────────┬──────────────────────────────────┬───────────────────────┤
│ SECCIONES         │ 2. Situación actual               │ 🧭 COACH              │
│ ✔ 1 Antecedentes  │                                  │                       │
│ ▶ 2 Situación     │ [ texto de la sección ......... ]│ [Pedir revisión]      │
│   3 Objetivo      │                                  │                       │
│   4 Causa raíz    │ Métricas                          │ ⚠ ALTA                │
│   5 Contramedidas │ ┌───────────────┬──────┬──────┐  │ La situación actual   │
│   6 Plan          │ │ Nombre        │Unidad│ Base │  │ no tiene datos        │
│   7 Seguimiento   │ │ Horas a 1.ª   │ h    │ 52   │  │ medibles.             │
│                   │ │ revisión      │      │      │  │ ¿Cuánto tarda hoy la  │
│                   │ └───────────────┴──────┴──────┘  │ primera revisión?     │
│                   │                                  │ [Aceptar] [Descartar] │
│                   │                Guardado ✓ 10:42  │                       │
├───────────────────┴──────────────────────────────────┴───────────────────────┤
│ Para avanzar a Análisis falta: • El objetivo no tiene fecha límite           │
│                                                     [Avanzar a Análisis →]   │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Recorrido de la demo (guion del video)

1. Entrar en **modo demo** con un usuario de ejemplo.
2. Crear un A3 desde la plantilla **"PRs que tardan en revisarse"**.
3. Borrar la métrica de la situación actual y **pedir revisión**: el coach detecta la falta de datos.
4. Intentar avanzar sin fecha en el objetivo: el sistema **bloquea y explica qué falta**.
5. Escribir un porqué que culpa a una persona: el coach lo **marca y propone reformularlo**.
6. Completar, avanzar por los estados y **cerrar como facilitador** (con otro usuario).
7. Cambiar a un equipo de **industria**: mostrar que Ishikawa usa las 6M y que el coach pregunta con vocabulario de planta.
8. Abrir la plantilla de **No conformidad ISO**: intentar cerrarla sin verificación de eficacia, ver el bloqueo, registrarla y cerrar.
9. Mostrar la **vista de impresión** en una hoja.

## 1.4. Instrucciones de instalación

> Estas instrucciones describen la instalación prevista. Se validarán contra el código en la entrega 2 (21 de enero de 2027).

### Requisitos

| Herramienta | Versión |
|---|---|
| Java (JDK) | 21 |
| Node.js | 20 o superior |
| Docker y Docker Compose | Versión reciente |
| Git | Cualquier versión reciente |

### Pasos

```bash
# 1. Clonar el repositorio
git clone <url-del-repositorio> raiza3
cd raiza3

# 2. Crear el archivo de variables de entorno a partir del ejemplo
cp .env.example .env

# 3. Levantar PostgreSQL con pgvector
docker compose up -d db

# 4. Levantar el backend en modo demo (IA simulada, sin API key)
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=demo

# 5. En otra terminal, levantar el frontend
cd frontend
npm ci
npm run dev
```

La aplicación queda disponible en `http://localhost:5173` y la API en `http://localhost:8080`. Las migraciones de Flyway crean el esquema y el perfil `demo` carga los usuarios y las seis plantillas de ejemplo.

### Usuarios de prueba (perfil `demo`)

| Usuario | Contraseña | Rol en los A3 de ejemplo |
|---|---|---|
| `autora@raiza3.demo` | `demo1234` | Autora (miembro de los equipos de los 3 rubros) |
| `facilitador@raiza3.demo` | `demo1234` | Facilitador y responsable de calidad |

### Variables de entorno

| Variable | Descripción | Obligatoria |
|---|---|---|
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | Conexión a PostgreSQL | Sí |
| `JWT_SECRET` | Clave para firmar los tokens | Sí |
| `LLM_PROVIDER` | `simulado` o `real` | No (por defecto `simulado`) |
| `LLM_API_KEY` | API key del proveedor de IA | Solo si `LLM_PROVIDER=real` |
| `LLM_PRESUPUESTO_MENSUAL_USD` | Tope de gasto mensual en IA | No (por defecto 15) |

### Ejecutar los tests

```bash
# Backend: unitarios, arquitectura e integración (Testcontainers necesita Docker)
cd backend && ./mvnw verify

# Frontend: componentes
cd frontend && npm test

# E2E: levanta la aplicación en modo demo y ejecuta Playwright
cd e2e && npx playwright test
```
