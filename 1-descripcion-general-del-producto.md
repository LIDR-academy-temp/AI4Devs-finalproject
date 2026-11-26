1. Descripción general del producto

Proyecto: Plataforma Fourier – Gestión centralizada de accesos y administración

Descripción general

Plataforma es el componente transversal del ecosistema Fourier. Centraliza la administración de aplicaciones, módulos, compañías, grupos de usuarios y usuarios, y todas las soluciones de la organización dependen de ella para sus permisos y accesos.

El proyecto es una reingeniería: reconstruye Plataforma con un stack propio, sin depender de la herramienta con la que se desarrolló originalmente. Conserva su flujo funcional e incorpora las reglas de negocio y mejoras ya definidas:
- Dos niveles de administración: global y por compañía.
- Un asistente de conexión para integrar aplicaciones.
- Inicio de sesión único (SSO) con Microsoft.
- Aplicaciones de terceros embebidas de forma segura.
- Un registro de auditoría completo.

Cada aplicación integrada consulta a Plataforma, en una sola petición, el perfil de acceso del usuario: módulos, permisos y etiquetas. Así, ninguna aplicación tiene que gestionar sus propios usuarios.

---

1.1. Objetivo:

🎯 Visión estratégica

Fase actual (reingeniería)
- Reconstruir Plataforma sin la herramienta original.
- Migrar todos los datos existentes sin que ningún usuario pierda accesos.
- Formalizar el modelo de administración en dos niveles.

Visión futura (escalabilidad)
- Ser el punto único de identidad y acceso de todas las soluciones de Fourier y de sus clientes.
- Integrar aplicaciones nuevas en minutos con un asistente de conexión.
- Sumar más proveedores de identidad y más aplicaciones embebidas sin cambiar el núcleo.

Objetivos del proyecto

- Eliminar la dependencia de la herramienta original, con sus portales, roles y licencias.
- Formalizar dos niveles de administración: el global, a cargo de Fourier, y el de cada compañía cliente.
- Simplificar la integración de aplicaciones con un asistente de conexión paso a paso.
- Conservar el historial: desactivar en lugar de eliminar.
- Garantizar el aislamiento de datos: la información mostrada siempre corresponde a la compañía activa.
- Dar trazabilidad total a los cambios sobre accesos y roles.

Problemas que resuelve

┌───────────────────────────┬────────────────────────────┐
│      Problema actual      │     Cómo lo resuelve       │
│                           │         Plataforma         │
├───────────────────────────┼────────────────────────────┤
│ Dependencia de licencias  │ Stack propio con React +   │
│ y portales de la          │ TypeScript y NestJS        │
│ herramienta original      │                            │
├───────────────────────────┼────────────────────────────┤
│ Sin separación clara      │ Roles de administrador     │
│ entre la administración   │ global y de compañía, con  │
│ de Fourier y la del       │ permisos por menú          │
│ cliente                   │                            │
├───────────────────────────┼────────────────────────────┤
│ Integrar una aplicación   │ Asistente de conexión en 4 │
│ era manual y propenso a   │  pasos, prueba de conexión │
│ errores                   │  y credenciales generadas  │
├───────────────────────────┼────────────────────────────┤
│ Se perdía el historial al │ Desactivación en lugar de  │
│  eliminar registros       │ eliminación                │
├───────────────────────────┼────────────────────────────┤
│ Riesgo de ver datos de    │ Aislamiento por compañía y │
│ otra compañía             │  recarga de las vistas al  │
│                           │ cambiar de compañía        │
├───────────────────────────┼────────────────────────────┤
│ Poca visibilidad de quién │ Registro de auditoría de   │
│  cambió qué               │ cada cambio en accesos y   │
│                           │ roles                      │
└───────────────────────────┴────────────────────────────┘

👥 Público objetivo

┌───────────────────┬────────────────────────────────────┐
│      Perfil       │       Qué hace en Plataforma       │
├───────────────────┼────────────────────────────────────┤
│                   │ Gestiona todas las compañías, las  │
│ Administrador     │ soluciones y el rol de             │
│ global (Fourier)  │ administrador global. Cambia de    │
│                   │ compañía con un selector.          │
├───────────────────┼────────────────────────────────────┤
│ Administrador de  │ Edita su compañía y gestiona sus   │
│ compañía          │ grupos de usuarios y usuarios. No  │
│ (cliente)         │ ve otras compañías ni la gestión   │
│                   │ de soluciones.                     │
├───────────────────┼────────────────────────────────────┤
│                   │ Accede a las aplicaciones según    │
│ Usuario final     │ los grupos donde está registrado   │
│                   │ su correo y las etiquetas que      │
│                   │ tiene asignadas.                   │
├───────────────────┼────────────────────────────────────┤
│                   │ Usa una cuenta compartida por      │
│ Usuario genérico  │ varias personas; cada una se       │
│                   │ identifica con su correo personal  │
│                   │ al ingresar.                       │
├───────────────────┼────────────────────────────────────┤
│ Aplicación        │ Consulta el perfil de acceso del   │
│ integrada         │ usuario y envía notificaciones a   │
│                   │ Plataforma.                        │
└───────────────────┴────────────────────────────────────┘

💰 Propuesta de valor para el negocio

- Velocidad de integración: las aplicaciones nuevas se conectan sin desarrollos a medida.
- Autonomía del cliente: cada compañía administra a sus propios usuarios y grupos, lo que reduce la carga operativa de Fourier.
- Seguridad y cumplimiento: SSO corporativo, aislamiento por compañía y auditoría.

---

1.2. Características y funcionalidades principales:

🔐 Inicio de sesión

- Ingreso con correo y contraseña propia de Plataforma.
- SSO con Microsoft, habilitado por compañía y conectado al directorio activo del cliente. Con el SSO activo, esa compañía solo ingresa con Microsoft.
- Si la compañía del usuario está desactivada, se bloquea el ingreso y se muestra un mensaje que lo explica.
- Los usuarios genéricos se identifican con su correo personal después de ingresar.

🛡️ Control de acceso

- Permisos por menú según el perfil, que se evalúan antes de cargar cada vista.

┌────────────────┬──────────────────┬───────────────────┐
│      Menú      │  Administrador   │ Administrador de  │
│                │      global      │     compañía      │
├────────────────┼──────────────────┼───────────────────┤
│ Gestión de     │ Acceso completo  │ Sin acceso        │
│ soluciones     │                  │                   │
├────────────────┼──────────────────┼───────────────────┤
│ Gestión de     │ Crea y edita     │ Ve y edita solo   │
│ compañías      │ cualquiera       │ la suya           │
├────────────────┼──────────────────┼───────────────────┤
│ Grupos y       │ Cualquier        │ Solo su compañía  │
│ usuarios       │ compañía         │                   │
└────────────────┴──────────────────┴───────────────────┘

- El último administrador global no puede quitarse el rol.

🧩 Gestión de soluciones (solo administrador global)

- Registro de aplicaciones con nombre, descripción, logos, módulos, permisos, labels y etiquetas.
- Código único legible para identificar cada aplicación, nunca por su nombre.
- Asistente de conexión en 4 pasos: datos básicos, conexión, módulos y permisos, etiquetas. Termina con un resumen y el botón Activar aplicación.
- Probar conexión, que indica al momento si la URL responde y, si falla, explica el motivo.
- Credenciales generadas que se muestran una sola vez y solo se pueden regenerar.
- Pestaña Integración: estado de conexión, última comunicación, eventos recientes y envío de una notificación de prueba.
- Antes de eliminar un elemento en uso, se muestran los grupos y usuarios afectados y solo se permite desactivarlo.

🏢 Gestión de compañías

- Alta y edición con datos legales, de contacto, logos (claro y oscuro), soluciones asociadas y customers.
- Validación de los customers externos antes de guardar.
- Al desactivar una compañía se desactivan sus usuarios. Al reactivarla, solo vuelven los usuarios que esa desactivación dejó inactivos.

👥 Grupos de usuarios

- Grupos con nombre, descripción y los módulos de cada aplicación asociada a la compañía.
- Los miembros se registran por correo; cada correo debe pertenecer a un usuario existente.
- Clonación de grupos en otra compañía y creación a partir de plantillas.
- Activación y desactivación sin perder la configuración.

👤 Gestión de usuarios

- Alta, edición, activación y desactivación, sin eliminación.
- El correo es único en toda la plataforma.
- Asignación de etiquetas por aplicación, también en forma masiva.
- Carga masiva desde una plantilla Excel, con validación de encabezados y un resumen de las filas cargadas y rechazadas, cada una con su motivo.

🧱 Widgets transversales

- Help Center: documentación y soporte del proyecto del cliente.
- Panel de notificaciones: notificaciones separadas por aplicación.
- Tarjeta de perfil: consistente en todas las vistas.

🖥️ Aplicaciones embebidas

- Aplicaciones de terceros embebidas de forma segura y a página completa.
- SSO hacia las aplicaciones integradas, sin un segundo inicio de sesión.

📋 Auditoría

- Cada cambio en grupos, módulos, compañías y roles queda registrado: quién lo hizo, sobre qué y cuándo.

🔄 Migración de datos

- Migración de compañías, aplicaciones, módulos, permisos, labels, etiquetas, grupos y usuarios desde la Plataforma anterior.
- Se conservan los IDs originales para trazar cada dato.
- Reporte de migración con los totales de origen frente a destino y los registros rechazados, cada uno con su motivo.

🌐 Multidioma

- Español como idioma principal e inglés como segundo idioma, en toda la interfaz y los mensajes.

📱 Diseño responsive

- Toda la interfaz se puede usar desde escritorio, tablet y móvil.
- Funciona en las versiones actuales de Chrome, Edge, Firefox y Safari.

🚫 Fuera de alcance

- Gestión de ambientes y despliegue.
- Portales, roles y licencias de la herramienta original.
- Proveedores de SSO distintos de Microsoft.
- Mejoras de usuarios genéricos (validación de correo, registro de sesiones, contraseña compartida), que quedan para un análisis posterior.

🧱 Tecnología y arquitectura

- Frontend: React + TypeScript.
- Backend: NestJS.
- Arquitectura: modular, organizada por funcionalidad, con una API REST entre el frontend y el backend.

📈 Roadmap y escalabilidad

Fase 1: Fundación
- Base del frontend, sistema de diseño e inicio de sesión.
- Control de acceso y niveles de administración.

Fase 2: Núcleo de administración
- Gestión de soluciones, compañías, grupos y usuarios.
- Carga masiva, auditoría y widgets transversales.

Fase 3: Backend y migración
- Backend en NestJS conectado a una base de datos postgresql.
- Migración de datos con su reporte de validación.

Fase 4: Integraciones
- SSO con Microsoft.
- SSO hacia las aplicaciones integradas.
- Aplicaciones embebidas y Help Center.

Expansión futura
- Nuevos proveedores de identidad.
- Mejoras de usuarios genéricos.
- Métricas de uso por aplicación y por compañía.


🗺️ Fases de realización

1. Descubrimiento y planificación: contexto funcional, PRD, alcance y criterios de aceptación.
2. Diseño UX/UI: flujos, prototipos y pantallas con shadcn/ui y el kit de diseño de la organización.
3. Desarrollo: frontend y backend por funcionalidad, guiados por especificaciones.
4. Pruebas y validación: pruebas funcionales, end-to-end, de accesibilidad y de seguridad, y validación de la migración.
5. Lanzamiento y monitorización: migración en producción, acompañamiento a las compañías y seguimiento de las integraciones.

---

1.3. Diseño y experiencia de usuario:

La interfaz se construye con la librería de componentes shadcn/ui y el kit de diseño definido por la organización. Esto da consistencia visual con el resto de las soluciones y componentes accesibles desde el inicio.

Agrega aquí las capturas de pantalla o el videotutorial.

Recorrido principal:
1. Ingreso. El usuario entra con correo y contraseña o con su cuenta de Microsoft.
2. Home. Ve las soluciones a las que tiene acceso según sus grupos y etiquetas, y entra a cualquiera de ellas. Algunas se abren embebidas a página completa.
3. Selector de compañía. Solo para administradores globales: cambian la compañía activa y todas las vistas se recargan con sus datos.
4. Administración de la compañía. El administrador gestiona usuarios, grupos y datos de su compañía, y puede hacer cargas masivas de usuarios.
5. Administración global. El administrador global gestiona las solucion

Principios de diseño:
- Componentes de shadcn/ui adaptados al kit de diseño de la organización: colores, tipografía, espaciados e iconografía.
- Tema claro y oscuro.
- Accesibilidad como requisito: contraste AA, navegación por teclado y foco visible.
- Mensajes de error y validación en lenguaje claro.
- Aviso de cambios sin guardar antes de salir de un formulario.

---

1.4. Instrucciones de instalación:

Requisitos: Node.js y Git.

# 1. Clonar el repositorio
git clone <url-del-repositorio>
cd <carpeta-del-proyecto>

# 2. Frontend (React + TypeScript)
cd frontend
npm install
npm run dev

# 3. Backend (NestJS)
cd backend
npm install
# Configurar las variables de entorno en .env
npm run dev

---