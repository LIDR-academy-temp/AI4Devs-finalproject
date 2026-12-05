# 2. Arquitectura del sistema

[← Volver al índice](./readme.md)

Plataforma es el componente transversal del ecosistema Fourier que centraliza **compañías, aplicaciones (soluciones), módulos, permisos, grupos de usuarios y usuarios**, y da acceso a las aplicaciones del ecosistema (DronaHQ, Nexus Hub, GLPI) con un **único ingreso por Microsoft Entra ID**.

El sistema se compone de dos aplicaciones independientes, ambas con **arquitectura hexagonal (puertos y adaptadores)**:

- **Backend:** API REST en **NestJS** desplegada en **Amazon EC2**.
- **Frontend:** SPA en **React** distribuida por **Amazon CloudFront**.
- **Base de datos:** **Amazon Aurora PostgreSQL Serverless v2** (RDS).

### **2.1. Diagrama de arquitectura:**

**Vista general del sistema**

```mermaid
flowchart LR
  user([Usuario<br/>navegador])

  subgraph AWS
    cf[Amazon CloudFront<br/>CDN · HTTPS · cabeceras de seguridad]
    s3[(Amazon S3<br/>SPA React compilada)]
    subgraph VPC
      alb[Application Load Balancer]
      ec2[Amazon EC2<br/>API NestJS]
      rds[(Aurora PostgreSQL<br/>Serverless v2)]
    end
    sm[Secrets Manager]
  end

  entra[Microsoft Entra ID]
  drona[DronaHQ]
  nexus[Nexus Hub]
  glpi[GLPI · Help Center]

  user -->|HTTPS| cf
  cf -->|estáticos| s3
  cf -->|/api/*| alb --> ec2
  ec2 -->|TLS| rds
  ec2 -.->|secretos al arrancar| sm
  user <-->|OIDC · idToken| entra
  ec2 -->|valida idToken| entra
  ec2 -->|tokens de embebido / SSO| drona
  ec2 -->|API REST| glpi
  user -->|iframe| drona
  user -->|iframe| nexus
```

**Arquitectura hexagonal en cada aplicación**

```mermaid
flowchart LR
  subgraph "Adaptadores primarios (entrada)"
    in1[Controllers REST NestJS]
    in2[Componentes y páginas React]
  end

  subgraph "Núcleo"
    subgraph "Aplicación"
      uc[Casos de uso]
      pin[Puertos de entrada]
      pout[Puertos de salida]
    end
    dom[Dominio<br/>entidades · value objects · reglas]
  end

  subgraph "Adaptadores secundarios (salida)"
    out1[Repositorios PostgreSQL]
    out2[Clientes Entra ID / DronaHQ / GLPI]
    out3[Cliente HTTP de la API · MSAL · storage]
  end

  in1 --> pin
  in2 --> pin
  pin --> uc --> dom
  uc --> pout
  out1 -. implementa .-> pout
  out2 -. implementa .-> pout
  out3 -. implementa .-> pout
```

**Patrón.** El sistema sigue una arquitectura **cliente-servidor desacoplada** (SPA + API REST) y, dentro de cada aplicación, la **arquitectura hexagonal** de Alistair Cockburn:

- **Dominio:** entidades y reglas de negocio puras (compañía, aplicación, módulo, permiso, grupo, usuario, sesión). No conoce frameworks, HTTP ni base de datos.
- **Aplicación:** casos de uso (`IniciarSesionConMicrosoft`, `ListarAplicacionesDelUsuario`, `AsignarUsuarioAGrupo`, `CrearCompania`…) que orquestan el dominio y declaran **puertos** (interfaces) para lo que necesitan del exterior.
- **Infraestructura:** **adaptadores** que implementan esos puertos (PostgreSQL, Entra ID, DronaHQ, GLPI, HTTP, React).
- **Regla de dependencia:** las dependencias apuntan siempre hacia el núcleo. El dominio y la aplicación no importan nada de NestJS, React ni de librerías de infraestructura.

**Por qué esta arquitectura.**

| Beneficio | Cómo se obtiene |
| --- | --- |
| Reglas de negocio protegidas | Permisos, acceso por compañía y estados de usuarios y aplicaciones viven en el dominio, aislados de cambios de framework, base de datos o proveedor. |
| Integraciones intercambiables | Entra ID, DronaHQ, GLPI y Nexus Hub son adaptadores detrás de puertos; cambiar o agregar un proveedor no toca los casos de uso. |
| Pruebas rápidas y fiables | Los casos de uso se prueban con adaptadores en memoria, sin base de datos ni red. |
| Convivencia con la Plataforma anterior | El acceso a datos es un adaptador: puede leer el esquema existente y escribir en uno propio sin que el dominio lo sepa. |
| Despliegues independientes | Frontend y backend se construyen y despliegan por separado, unidos solo por el contrato REST. |
| Frontend barato y rápido | La SPA son archivos estáticos con hash servidos desde el borde de CloudFront. |
| Base de datos elástica | Aurora Serverless v2 ajusta su capacidad (ACU) a la carga. |

**Sacrificios y déficits.**

- **Más código y más capas:** interfaces, mapeadores entre capas (entidad ↔ fila ↔ DTO) y ensamblaje de dependencias. Para pantallas o endpoints muy simples (CRUD) se siente como ceremonia.
- **Curva de aprendizaje:** el equipo debe respetar la regla de dependencia; sin revisión, es fácil filtrar NestJS o React al núcleo. Se mitiga con reglas de lint que prohíben esas importaciones.
- **Hexagonal en el frontend es menos habitual:** React empuja a mezclar lógica y vista; separar casos de uso de componentes exige disciplina.
- **EC2 como punto único de falla** si se despliega una sola instancia, y el sistema operativo lo administra el equipo. Escalar horizontalmente obliga a que el estado en memoria (p. ej. límite de intentos) pase a un almacén compartido.
- **Aurora Serverless v2:** arranque en frío si la capacidad mínima es 0 y costo menos predecible que una instancia fija.

### **2.2. Descripción de componentes principales:**

**Backend (NestJS)**

| Componente | Tecnología | Responsabilidad |
| --- | --- | --- |
| Dominio | TypeScript puro | Entidades y value objects (`Company`, `Application`, `Module`, `Permission`, `UserGroup`, `User`, `Email`, `CompanyId`), reglas de acceso y errores de dominio. |
| Casos de uso | TypeScript puro | Un servicio por acción del negocio. Reciben puertos por constructor y devuelven resultados de dominio. |
| Puertos de salida | Interfaces TypeScript | `CompanyRepository`, `UserRepository`, `GroupRepository`, `SessionRepository`, `IdentityProvider`, `EmbedTokenProvider`, `HelpDeskGateway`, `AuditLog`, `Clock`. |
| Adaptadores de entrada | NestJS (controllers, guards, pipes, filtros) | API REST `/api/v1`, validación de DTOs, autenticación por JWT, autorización por permisos y traducción de errores de dominio a HTTP. |
| Adaptador de persistencia | PostgreSQL con ORM (TypeORM/Prisma) | Implementa los repositorios sobre Aurora PostgreSQL; migraciones versionadas. |
| Adaptadores externos | `jose`, clientes HTTP | Validación del `idToken` de Entra ID, tokens de embebido y SSO (SAML/JWT) de DronaHQ, API de GLPI. |
| Módulos NestJS | Inyección de dependencias de Nest | Ensamblan cada contexto: enlazan cada puerto con su adaptador (`{ provide: USER_REPOSITORY, useClass: PostgresUserRepository }`). |
| Observabilidad | pino + CloudWatch | Logs estructurados en JSON con datos sensibles ocultos. |

**Frontend (React)**

| Componente | Tecnología | Responsabilidad |
| --- | --- | --- |
| Dominio | TypeScript puro | Modelos y reglas que la interfaz necesita: permisos por menú (`can()`), estados, validaciones. |
| Casos de uso | TypeScript puro | `iniciarSesion`, `obtenerHome`, `crearUsuario`, `asignarGrupo`… dependen de puertos, no de `fetch` ni de React. |
| Puertos | Interfaces TypeScript | `AuthGateway`, `CompanyGateway`, `UserGateway`, `SessionStorage`, `IdentityProvider`. |
| Adaptadores de salida | `fetch`/cliente HTTP, MSAL Browser | Implementan los puertos contra la API REST y contra Microsoft Entra ID. |
| Adaptadores de entrada (UI) | React 19, React Router, TanStack Query, React Hook Form + Zod | Páginas y componentes; los hooks llaman a casos de uso, nunca a la API directamente. |
| Contenedor de dependencias | Contexto de React | Inyecta los adaptadores reales en producción y adaptadores en memoria en pruebas. |
| Interfaz | shadcn/ui, Tailwind CSS, i18next | Componentes accesibles, temas claro/oscuro, español e inglés. |

**Infraestructura**

| Componente | Tecnología | Responsabilidad |
| --- | --- | --- |
| CDN | Amazon CloudFront + S3 | Distribuye la SPA y enruta `/api/*` al backend. |
| Cómputo | Amazon EC2 + ALB | Ejecuta la API NestJS detrás de un balanceador con TLS. |
| Base de datos | Aurora PostgreSQL Serverless v2 | Persistencia relacional con escalado automático. |
| Secretos | AWS Secrets Manager | Credenciales de base, llaves de firma y tokens de integraciones. |
| Identidad | Microsoft Entra ID | Ingreso único (OIDC) de los usuarios de cada compañía. |

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

El proyecto se divide en dos aplicaciones. Ambas aplican la arquitectura hexagonal y se organizan **por contexto de negocio** (*bounded context*) y, dentro de cada contexto, **por capa**.

Contextos: `identity` (ingreso y sesión), `companies`, `applications` (soluciones, módulos y permisos), `users`, `groups`, `access` (cálculo de accesos), `integrations` (DronaHQ, Nexus Hub, GLPI), `audit` y `notifications`.

**Backend**

```
backend/
├── src/
│   ├── contexts/
│   │   ├── users/
│   │   │   ├── domain/
│   │   │   │   ├── entities/          User, UserStatus
│   │   │   │   ├── value-objects/     Email, UserId
│   │   │   │   └── errors/            UserNotFound, EmailAlreadyInUse
│   │   │   ├── application/
│   │   │   │   ├── use-cases/         CreateUser, ListUsers, DeactivateUser
│   │   │   │   ├── ports/             UserRepository, AuditLog
│   │   │   │   └── dto/               Comandos y resultados de los casos de uso
│   │   │   └── infrastructure/
│   │   │       ├── http/              UsersController, DTOs de entrada/salida
│   │   │       ├── persistence/       PostgresUserRepository, mapeadores, entidades ORM
│   │   │       └── users.module.ts    Enlaza puertos con adaptadores
│   │   ├── companies/ applications/ groups/ access/ identity/ integrations/ audit/
│   ├── shared/
│   │   ├── domain/                    Entity, ValueObject, DomainError, Result
│   │   └── infrastructure/            Guards de sesión y permisos, filtro de errores, logger, config
│   ├── app.module.ts
│   └── main.ts
├── migrations/                        Migraciones versionadas de PostgreSQL
└── test/
    ├── unit/                          Dominio y casos de uso con adaptadores en memoria
    ├── integration/                   Adaptadores contra PostgreSQL real
    └── e2e/                           API completa
```

**Frontend**

```
frontend/
├── src/
│   ├── modules/
│   │   ├── users/
│   │   │   ├── domain/                Modelos y reglas (User, validaciones)
│   │   │   ├── application/           Casos de uso y puertos (UserGateway)
│   │   │   ├── infrastructure/        HttpUserGateway, mapeadores de la API
│   │   │   └── ui/                    Páginas, componentes y hooks de React
│   │   ├── auth/ companies/ applications/ groups/ home/ audit/ integrations/
│   ├── shared/
│   │   ├── domain/                    Permisos por menú (can), tipos comunes
│   │   ├── infrastructure/            Cliente HTTP, MSAL, almacenamiento
│   │   └── ui/                        Design system (shadcn/ui), layouts, i18n
│   ├── app/                           Router, providers y contenedor de dependencias
│   └── main.tsx
└── tests/                             Unitarias, de componentes y e2e (Playwright)
```

| Carpeta | Propósito |
| --- | --- |
| `domain/` | Núcleo del negocio. Sin dependencias externas. |
| `application/` | Casos de uso y puertos. Solo depende de `domain/`. |
| `infrastructure/` | Adaptadores: HTTP, base de datos, proveedores externos. Depende de `application/` y `domain/`. |
| `ui/` (frontend) | Adaptador primario: React. Llama a casos de uso a través de hooks. |
| `shared/` | Piezas transversales reutilizadas por todos los contextos. |

### **2.4. Infraestructura y despliegue**

```mermaid
flowchart TB
  dev[Desarrollador] -->|push / pull request| repo[Repositorio Git]
  repo --> ci[CI/CD<br/>lint · tests · build]

  subgraph "Frontend"
    ci -->|build React| s3[(S3 privado)]
    ci -->|invalidar index.html| cf[CloudFront<br/>ACM · WAF · OAC]
    cf --- s3
  end

  subgraph "VPC"
    subgraph "Subred pública"
      alb[ALB · HTTPS]
    end
    subgraph "Subred privada"
      ec2[EC2 · Node.js<br/>API NestJS]
      rds[(Aurora PostgreSQL<br/>Serverless v2)]
    end
  end

  ci -->|artefacto + migraciones| ec2
  cf -->|/api/*| alb --> ec2 -->|TLS 5432| rds
  sm[Secrets Manager] -.-> ec2
  ec2 -.->|logs y métricas| cw[CloudWatch]
```

| Recurso | Configuración |
| --- | --- |
| **CloudFront** | Una distribución con el dominio de Plataforma y certificado ACM. Comportamiento por defecto → S3; `/api/*` → ALB. Al compartir origen, la cookie de refresco `SameSite=Strict` funciona sin CORS. Política de cabeceras de respuesta (CSP, HSTS, etc.). Assets con hash con caché larga, `index.html` con `no-cache`, y errores 403/404 → `index.html` para las rutas de la SPA. WAF con reglas administradas. |
| **S3** | Bucket privado, solo accesible por CloudFront mediante Origin Access Control. Versionado activado para volver atrás. |
| **ALB** | Termina TLS y reenvía a la EC2; *health check* en `/api/v1/health`. Solo acepta tráfico de CloudFront. |
| **EC2** | Linux en subred privada con Node.js LTS; la API corre bajo systemd o PM2. Solo acepta tráfico del ALB. Administración por SSM Session Manager, sin SSH público. Rol IAM con permiso de lectura de sus secretos. |
| **Aurora PostgreSQL Serverless v2** | Subred privada, solo accesible desde la EC2. TLS obligatorio, cifrado en reposo con KMS, copias automáticas y capacidad mínima/máxima de ACU según el entorno. |
| **Secrets Manager** | Cadena de conexión, llave de firma de sesiones, credenciales de DronaHQ y GLPI. |
| **CloudWatch** | Logs de la API y alarmas: salud del ALB, CPU de la EC2, ACU y conexiones de Aurora. |

**Proceso de despliegue.**

1. **Integración continua** en cada pull request: lint, pruebas unitarias e integración de ambas aplicaciones, build y e2e.
2. **Frontend:** build de React con las variables del entorno; se suben los assets a S3, luego `index.html`, y se invalida `index.html` en CloudFront.
3. **Backend:** build de NestJS; se copia el artefacto a la EC2, se ejecutan las migraciones de base de datos y se reinicia el servicio. La API valida su configuración al arrancar y no levanta si falta un secreto.
4. **Verificación:** el ALB marca sana la instancia con el *health check* y se hace una prueba de humo (ingreso y home).
5. **Vuelta atrás:** versión anterior del bucket para el frontend y artefacto anterior para el backend. Las migraciones son aditivas para que el código anterior siga funcionando.

Entornos: **desarrollo**, **QA** y **producción**, cada uno con su distribución, instancia y clúster.

### **2.5. Seguridad**

| Práctica | Descripción |
| --- | --- |
| **Ingreso único con Microsoft Entra ID** | El frontend obtiene el `idToken` con MSAL y el backend lo valida (firma con las llaves públicas de Microsoft, audiencia, emisor por tenant y vencimiento). Además comprueba que el tenant corresponda a la compañía y que compañía y usuario estén activos. No hay contraseñas propias. |
| **Sesión de corta vida** | Token de acceso JWT de 15 minutos enviado como `Authorization: Bearer`. Token de refresco aleatorio en cookie `HttpOnly; Secure; SameSite=Strict`, del que solo se guarda el hash; rota en cada uso y se revoca al cerrar sesión. |
| **Autorización en el dominio** | Las reglas de acceso son parte del dominio: un guard de NestJS valida la sesión y un caso de uso decide el permiso. El aislamiento por compañía se aplica en cada consulta, así un usuario nunca ve datos de otra compañía. El frontend usa las mismas reglas solo para mostrar u ocultar menús; la decisión final es siempre del backend. |
| **CSRF y CORS** | Las rutas que usan la cookie exigen una cabecera propia y un `Origin` permitido. CORS con lista explícita de orígenes, nunca `*` con credenciales. |
| **Validación de entradas** | DTOs validados en el adaptador de entrada y value objects que no se pueden crear inválidos (`Email`, `CompanyId`). Tamaño máximo de cuerpo y paginación acotada. |
| **Límite de intentos** | Límites por IP en el ingreso y en operaciones costosas, con `429` y `Retry-After`. |
| **Mínimo privilegio en datos** | Usuarios de base con los permisos justos (lectura sobre el esquema heredado, escritura solo sobre el propio). Consultas parametrizadas, sin SQL concatenado. |
| **Cabeceras y CSP** | CloudFront envía `Content-Security-Policy` con orígenes explícitos (`frame-ancestors 'none'`, `object-src 'none'`, `frame-src` solo para Nexus Hub, DronaHQ y Microsoft), HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy` y `Permissions-Policy`. |
| **Integraciones seguras** | El backend pide a DronaHQ un token por usuario y nunca expone credenciales de la cuenta. Los tokens de GLPI y las respuestas SAML viajan en el cuerpo de un `POST`, nunca en la URL, y solo a orígenes permitidos. Toda URL que el frontend convierte en enlace, imagen o iframe debe ser `https`. |
| **Secretos fuera del código** | Secrets Manager e IAM; nada sensible en el repositorio ni en variables del build del frontend. |
| **Errores y logs sin fugas** | Los errores inesperados responden un `500` genérico. Los logs ocultan tokens, cookies y cabeceras de autorización. |
| **Red** | EC2 y Aurora en subredes privadas; grupos de seguridad encadenados CloudFront → ALB → EC2 → RDS; cifrado en tránsito (TLS) y en reposo (KMS); WAF en el borde. |

Ejemplo — la regla de acceso vive en el dominio y el controller solo la invoca:

```ts
// domain: regla pura, sin framework
export function canManageCompany(user: User, companyId: CompanyId): boolean {
  return user.isGlobalAdmin() || (user.isCompanyAdmin() && user.belongsTo(companyId))
}

// application: el caso de uso aplica la regla
export class ListCompanyUsers {
  constructor(private readonly users: UserRepository) {}
  async execute(actor: User, companyId: CompanyId) {
    if (!canManageCompany(actor, companyId)) throw new AccessDenied()
    return this.users.findByCompany(companyId)
  }
}

// infrastructure: adaptador de entrada NestJS
@Controller('api/v1/companies/:companyId/users')
@UseGuards(SessionGuard)
export class UsersController {
  constructor(private readonly listCompanyUsers: ListCompanyUsers) {}
  @Get()
  list(@CurrentUser() actor: User, @Param('companyId') companyId: string) {
    return this.listCompanyUsers.execute(actor, CompanyId.from(companyId))
  }
}
```

### **2.6. Tests**

La arquitectura hexagonal define la estrategia de pruebas: el núcleo se prueba aislado y cada adaptador se prueba contra su tecnología real.

| Nivel | Herramienta | Qué cubre |
| --- | --- | --- |
| Dominio | Jest / Vitest | Entidades, value objects y reglas de acceso, sin dependencias. |
| Casos de uso | Jest / Vitest + adaptadores en memoria | Cada caso de uso con sus puertos sustituidos por implementaciones en memoria. |
| Adaptadores de persistencia | Jest + PostgreSQL en contenedor (Testcontainers) | Que los repositorios guardan y leen correctamente y respetan el aislamiento por compañía. |
| API (backend e2e) | Jest + Supertest | Endpoints completos: autenticación, códigos HTTP y forma de las respuestas. |
| Componentes (frontend) | Vitest + Testing Library | Pantallas con casos de uso sobre gateways en memoria. |
| End-to-end | Playwright | Recorridos completos del usuario en el navegador. |

Algunos ejemplos:

- **Dominio:** un administrador de compañía puede gestionar usuarios de su compañía pero no los de otra; un administrador global puede gestionar cualquiera.
- **Value objects:** `Email.from('no-es-un-correo')` lanza un error de dominio; un correo se normaliza a minúsculas.
- **Caso de uso `IniciarSesionConMicrosoft`:** rechaza un `idToken` de un tenant que no corresponde a la compañía, a un usuario inactivo y a una compañía inactiva; con datos válidos emite la sesión.
- **Caso de uso `CrearUsuario`:** falla si el correo ya existe o pertenece a un dominio de otra compañía, y registra el evento en la auditoría.
- **Caso de uso `ObtenerHome`:** devuelve solo las aplicaciones activas en las que el usuario tiene al menos un permiso por sus grupos.
- **Adaptador PostgreSQL:** la búsqueda de usuarios por compañía nunca devuelve usuarios de otra compañía.
- **API:** una petición sin token responde `401`; con token de otra compañía, `403`; el refresco rota la cookie y el token anterior deja de servir.
- **Integración DronaHQ:** el token de embebido se pide para el usuario y nunca expone las credenciales de la cuenta.
- **End-to-end:** ingreso con Microsoft, home con las aplicaciones de la compañía, creación de un usuario y asignación a un grupo.
