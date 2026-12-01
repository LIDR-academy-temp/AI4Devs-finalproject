# 4. Especificación de la API

[← Volver al índice](./readme.md)

La API REST de Plataforma (NestJS, base `/api/v1`) usa JSON en solicitudes y respuestas, `Authorization: Bearer <token>` en toda ruta protegida, `companyId` siempre en la ruta para aislar cada compañía y errores con el cuerpo `{ code, message, details? }`.

Se describen los tres endpoints que sostienen el flujo principal del usuario:

1. **`POST /auth/sso`**: ingreso único con Microsoft Entra ID.
2. **`GET /companies/{companyId}/me/applications`**: aplicaciones que el usuario ve en su home.
3. **`POST /companies/{companyId}/applications/{applicationCode}/embed/token`**: token para abrir embebida una aplicación de DronaHQ.

## 4.1. Especificación OpenAPI

```yaml
openapi: 3.0.3
info:
  title: Plataforma Fourier API
  version: 1.0.0
  description: >
    API de Plataforma: compañías, aplicaciones, permisos, grupos y usuarios del
    ecosistema Fourier, con ingreso único por Microsoft Entra ID.
servers:
  - url: https://plataforma.fourier.com.co/api/v1
    description: Producción (CloudFront → ALB → EC2)
  - url: http://127.0.0.1:8787/api/v1
    description: Desarrollo local

tags:
  - name: Autenticación
  - name: Home
  - name: Embebido

paths:
  /auth/sso:
    post:
      tags: [Autenticación]
      summary: Inicia sesión con el idToken de Microsoft Entra ID
      description: >
        Valida firma, audiencia (`ENTRA_CLIENT_ID`), emisor y vigencia del idToken;
        busca al usuario por correo y exige el tenant (`tid`) configurado para su
        compañía. Devuelve un token de acceso de 15 minutos y crea la cookie de
        refresco `plataforma_refresh` (12 h, rota en cada refresco).
        Límite: 20 intentos por minuto y por cliente.
      security: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/SsoRequest'
      responses:
        '200':
          description: Sesión abierta
          headers:
            Set-Cookie:
              description: 'plataforma_refresh=…; HttpOnly; Secure; SameSite=Strict; Path=/api/v1/auth'
              schema: { type: string }
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/SessionResponse'
        '400':
          $ref: '#/components/responses/ValidationFailed'
        '401':
          description: >
            `AUTH_SSO_TENANT_MISMATCH`: token inválido, cuenta de otro directorio o
            correo sin usuario. Todos responden igual para no revelar qué correos existen.
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
        '403':
          description: '`AUTH_USER_INACTIVE` o `AUTH_COMPANY_INACTIVE`'
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
        '429':
          $ref: '#/components/responses/RateLimited'

  /companies/{companyId}/me/applications:
    get:
      tags: [Home]
      summary: Aplicaciones del usuario en el home de una compañía
      description: >
        Devuelve, ordenadas por nombre, las aplicaciones activas asociadas a la
        compañía en las que al menos un módulo activo está habilitado por un grupo
        activo del usuario. El administrador global que gestiona otra compañía ve
        todas las aplicaciones activas asociadas a ella. Requiere la acción `company.view`.
      parameters:
        - $ref: '#/components/parameters/CompanyId'
      responses:
        '200':
          description: Lista de aplicaciones (vacía si el usuario no tiene ninguna)
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/HomeApplication'
        '401':
          $ref: '#/components/responses/Unauthenticated'
        '403':
          description: '`ACCESS_DENIED`: la compañía está fuera del alcance del usuario'
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
        '404':
          $ref: '#/components/responses/NotFound'

  /companies/{companyId}/applications/{applicationCode}/embed/token:
    post:
      tags: [Embebido]
      summary: Token del usuario para abrir una microapp de DronaHQ embebida
      description: >
        Sin cuerpo. Valida, en este orden: sesión, pertenencia a la compañía, que la
        aplicación exista con inicio `embed`, que su microapp esté publicada y la
        compañía la tenga asociada, y que los grupos del usuario le den acceso.
        Luego pide a DronaHQ (Secure Embed) un token con los módulos, permisos,
        grupos y etiquetas reales del usuario. Nunca devuelve el token de la cuenta de Drona.
      parameters:
        - $ref: '#/components/parameters/CompanyId'
        - name: applicationCode
          in: path
          required: true
          description: Código único de la aplicación (código del manifiesto de la microapp)
          schema: { type: string, example: orquestador_next }
      responses:
        '200':
          description: Token emitido
          headers:
            Cache-Control:
              schema: { type: string, example: no-store }
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/EmbedToken'
        '401':
          $ref: '#/components/responses/Unauthenticated'
        '403':
          description: >
            `FORBIDDEN` con `details.reason`: `NOT_MEMBER`, `NOT_CONFIGURED`,
            `NO_ACCESS` o `NOT_IN_STUDIO` (el Studio no tiene un usuario con ese correo).
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
        '404':
          description: '`NOT_FOUND`: la compañía no existe o la aplicación no es embebida'
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
        '502':
          description: '`EMBED_UNAVAILABLE`: DronaHQ falla, no responde en 10 s o responde sin token'
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
      description: Token de acceso de 15 minutos firmado por el backend

  parameters:
    CompanyId:
      name: companyId
      in: path
      required: true
      description: UUID de la compañía
      schema: { type: string, format: uuid }

  schemas:
    SsoRequest:
      type: object
      required: [idToken]
      properties:
        idToken:
          type: string
          minLength: 1
          maxLength: 16384
          description: idToken emitido por Microsoft (MSAL)

    SessionResponse:
      type: object
      required: [accessToken, expiresIn, session]
      properties:
        accessToken: { type: string }
        expiresIn: { type: integer, description: Segundos de vigencia, example: 900 }
        session:
          type: object
          properties:
            user:
              type: object
              properties:
                id: { type: string, format: uuid }
                firstName: { type: string }
                lastName: { type: string }
                email: { type: string, format: email }
                isGeneric: { type: boolean }
                isCompanyAdmin: { type: boolean }
                isGlobalAdmin: { type: boolean }
                isCompaniesAdmin: { type: boolean }
                isSolutionsAdmin: { type: boolean }
            company:
              type: object
              properties:
                id: { type: string, format: uuid }
                name: { type: string }
                logos: { type: object, additionalProperties: true }
            personalEmailRequired: { type: boolean }
            personalEmail: { type: string, nullable: true }

    HomeApplication:
      type: object
      required: [code, name, integrationUrl]
      properties:
        code: { type: string, description: Código único de la aplicación }
        name: { type: string }
        description: { type: string }
        logoUrl: { type: string, format: uri }
        integrationUrl: { type: string, description: URL de integración (puede ir vacía) }
        signIn:
          type: string
          enum: [link, saml, jwt, embed]
          description: Cómo se abre la aplicación. Ausente equivale a `link`.
        embedPath:
          type: string
          description: 'Solo con `signIn: embed` y microapp completa: `/c/{companyId}/apps/{code}`'
        unavailableReason:
          type: string
          enum: [SSO_NOT_CONFIGURED, NO_INTEGRATION_URL]
          description: Por qué la tarjeta aparece deshabilitada

    EmbedToken:
      type: object
      required: [token, studioOrigin, appRef, application]
      properties:
        token: { type: string, description: Token SSO del usuario emitido por DronaHQ }
        studioOrigin: { type: string, format: uri }
        appRef: { type: string, description: embedId de la microapp }
        application:
          type: object
          properties:
            code: { type: string }
            name: { type: string }

    Error:
      type: object
      required: [code, message]
      properties:
        code: { type: string, example: VALIDATION_FAILED }
        message: { type: string, description: Solo para diagnóstico; la interfaz traduce por `code` }
        details: { type: object, additionalProperties: true }

  responses:
    ValidationFailed:
      description: '`VALIDATION_FAILED`: `details.fields` indica los campos inválidos'
      content:
        application/json:
          schema: { $ref: '#/components/schemas/Error' }
    Unauthenticated:
      description: '`UNAUTHENTICATED` o `AUTH_SESSION_EXPIRED`'
      content:
        application/json:
          schema: { $ref: '#/components/schemas/Error' }
    NotFound:
      description: '`NOT_FOUND`'
      content:
        application/json:
          schema: { $ref: '#/components/schemas/Error' }
    RateLimited:
      description: '`RATE_LIMITED`: ver cabecera `Retry-After` y `details.retryAfter` (segundos)'
      headers:
        Retry-After:
          schema: { type: integer }
      content:
        application/json:
          schema: { $ref: '#/components/schemas/Error' }

security:
  - bearerAuth: []
```

## 4.2. Ejemplos de petición y respuesta

### `POST /api/v1/auth/sso`

```http
POST /api/v1/auth/sso HTTP/1.1
Content-Type: application/json
X-Requested-With: plataforma

{ "idToken": "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIs…" }
```

```http
HTTP/1.1 200 OK
Set-Cookie: plataforma_refresh=…; Path=/api/v1/auth; HttpOnly; Secure; SameSite=Strict; Max-Age=43200
Content-Type: application/json

{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9…",
  "expiresIn": 900,
  "session": {
    "user": {
      "id": "6c1e2f4a-9b3d-4e7a-8c2b-1f0d3e5a7b9c",
      "firstName": "María",
      "lastName": "López",
      "email": "maria.lopez@wow.example.com",
      "isGeneric": false,
      "isCompanyAdmin": false,
      "isGlobalAdmin": false,
      "isCompaniesAdmin": false,
      "isSolutionsAdmin": false
    },
    "company": { "id": "0b7e…", "name": "Wow", "logos": {} },
    "personalEmailRequired": false,
    "personalEmail": null
  }
}
```

Error con una cuenta de otro directorio o un correo sin usuario:

```json
{ "code": "AUTH_SSO_TENANT_MISMATCH", "message": "The Microsoft account has no access to Plataforma" }
```

### `GET /api/v1/companies/{companyId}/me/applications`

```http
GET /api/v1/companies/0b7e9a52-3c1d-4f6e-a8b9-2d4c6e8f0a1b/me/applications HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9…
Accept-Language: es
```

```json
[
  {
    "code": "easy-track",
    "name": "Easy Track",
    "description": "Seguimiento de pedidos y entregas.",
    "logoUrl": "https://storage.example.com/logos/easy-track.png",
    "integrationUrl": "https://easy-track.example.com/"
  },
  {
    "code": "orquestador_next",
    "name": "Orquestador",
    "description": "Microapps de la operación.",
    "logoUrl": "https://storage.example.com/logos/orquestador.png",
    "integrationUrl": "",
    "signIn": "embed",
    "embedPath": "/c/0b7e9a52-3c1d-4f6e-a8b9-2d4c6e8f0a1b/apps/orquestador_next"
  }
]
```

### `POST /api/v1/companies/{companyId}/applications/{applicationCode}/embed/token`

```http
POST /api/v1/companies/0b7e9a52-3c1d-4f6e-a8b9-2d4c6e8f0a1b/applications/orquestador_next/embed/token HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9…
```

```http
HTTP/1.1 200 OK
Cache-Control: no-store
Content-Type: application/json

{
  "token": "<token SSO del usuario>",
  "studioOrigin": "https://sandbox-studio.fouriering.com",
  "appRef": "<embedId de la microapp>",
  "application": { "code": "orquestador_next", "name": "Orquestador" }
}
```

Error cuando los grupos del usuario no le dan la aplicación:

```json
{
  "code": "FORBIDDEN",
  "message": "The application is not enabled for the user",
  "details": { "reason": "NO_ACCESS" }
}
```
