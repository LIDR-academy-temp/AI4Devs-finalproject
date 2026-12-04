# 4. Especificación de la API

## Convenciones

| Aspecto | Convención |
|---|---|
| Base | `/api` |
| Formato | JSON (`application/json`) |
| Autenticación | `Authorization: Bearer <JWT>` en todos los endpoints salvo `POST /api/auth/login` |
| Errores | Problem Details, RFC 9457 (`application/problem+json`) |
| Concurrencia | Las modificaciones de un A3 envían la `version` leída. Si otra persona lo modificó antes, se responde `409 Conflict` |
| Documentación viva | springdoc-openapi publica la especificación completa en `/v3/api-docs` y Swagger UI en `/swagger-ui.html` |

### Formato de error

Las reglas del método devuelven **todos** los faltantes juntos, no solo el primero:

```json
{
  "type": "https://raiza3.app/errores/regla-a3-incumplida",
  "title": "El A3 no cumple las condiciones para avanzar",
  "status": 422,
  "detail": "No se puede pasar de ANALISIS a IMPLEMENTACION.",
  "instance": "/api/informes/5f0c.../transiciones",
  "faltantes": [
    "La contramedida \"Turnos diarios de revisión\" no se vincula a ninguna causa raíz.",
    "La acción \"Definir turnos\" no tiene responsable o fecha."
  ]
}
```

## Endpoints

| Método | Ruta | Descripción | Historia |
|---|---|---|---|
| POST | `/api/auth/login` | Iniciar sesión y obtener el JWT | HU-01 |
| GET | `/api/rubros` | Presets de rubro con sus categorías de Ishikawa y plantillas sugeridas | HU-02, HU-08 |
| GET | `/api/equipos` | Equipos del usuario | HU-02 |
| POST | `/api/equipos` | Crear un equipo con su rubro (`{ "nombre": "...", "rubro": "INDUSTRIA_AGRO" }`) | HU-02 |
| POST | `/api/equipos/{equipoId}/invitaciones` | Generar un código de invitación | HU-02 |
| POST | `/api/invitaciones/{codigo}/aceptar` | Unirse a un equipo con un código | HU-03 |
| GET | `/api/equipos/{equipoId}/informes?estado=&tipo=` | Listar los A3 del equipo | HU-04 |
| **POST** | **`/api/equipos/{equipoId}/informes`** | **Crear un A3 de Mejora o de No conformidad (desde cero o desde plantilla)** | **HU-04, HU-17** |
| GET | `/api/plantillas?rubro=` | Listar las plantillas de ejemplo (las del rubro primero) | HU-04 |
| GET | `/api/informes/{id}` | Obtener un A3 completo | HU-05 |
| GET | `/api/informes/{id}/historial` | Historial de cambios de estado (quién, cuándo, de qué estado a cuál) | HU-10 |
| PATCH | `/api/informes/{id}` | Actualizar secciones de texto (guardado automático) | HU-05 |
| PUT | `/api/informes/{id}/metricas` | Reemplazar las métricas | HU-06 |
| PUT | `/api/informes/{id}/cadenas-porques` | Reemplazar las cadenas de porqués | HU-07 |
| PUT | `/api/informes/{id}/causas-ishikawa` | Reemplazar las causas de Ishikawa | HU-08 |
| PUT | `/api/informes/{id}/causas-raiz` | Marcar qué porqués o causas son raíz | HU-07, HU-08 |
| PUT | `/api/informes/{id}/contramedidas` | Reemplazar contramedidas, sus vínculos y el plan | HU-09 |
| PATCH | `/api/informes/{id}/acciones/{accionId}` | Cambiar el estado de una acción del plan | HU-09 |
| PUT | `/api/informes/{id}/facilitador` | Asignar facilitador | HU-11 |
| PUT | `/api/informes/{id}/no-conformidad` | Actualizar origen, norma, requisito y corrección inmediata (solo No conformidad) | HU-17 |
| PUT | `/api/informes/{id}/verificacion-eficacia` | Registrar la verificación de eficacia (solo No conformidad, en Seguimiento) | HU-18 |
| **POST** | **`/api/informes/{id}/transiciones`** | **Avanzar al siguiente estado PDCA** | **HU-10, HU-11** |
| **POST** | **`/api/informes/{id}/secciones/{seccion}/revisiones`** | **Pedir una revisión al coach** | **HU-12** |
| PATCH | `/api/observaciones/{observacionId}` | Aceptar o descartar una observación | HU-13 |
| GET | `/api/informes/{id}/similares` | A3 similares del mismo equipo (P3) | HU-16 |

> Las rutas `PUT` sobre partes del A3 reemplazan esa parte completa. Así el frontend envía el estado de una sección entera, lo que simplifica el guardado automático y deja al agregado validar la sección como un todo.

## Especificación OpenAPI de los 3 endpoints principales

```yaml
openapi: 3.0.3
info:
  title: RaízA3 API
  version: 0.1.0
  description: API para gestionar A3 Lean con revisión de un coach de IA.
servers:
  - url: http://localhost:8080
security:
  - bearerAuth: []

paths:
  /api/equipos/{equipoId}/informes:
    post:
      summary: Crear un A3
      description: >
        Crea un A3 en estado BORRADOR en el equipo indicado. El A3 toma el
        rubro del equipo. Si se envía plantillaId, se inicializa con el
        contenido de esa plantilla. Si el tipo es NO_CONFORMIDAD, se deben
        enviar el origen, la norma y el requisito. El usuario autenticado
        queda como autor. Si ya hay una No conformidad abierta en el equipo
        sobre el mismo requisito, el A3 se crea igual y la respuesta lo
        informa en avisos.
      operationId: crearInforme
      tags: [Informes]
      parameters:
        - $ref: '#/components/parameters/EquipoId'
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CrearInformeRequest'
            examples:
              mejoraDesdePlantilla:
                value:
                  titulo: Scrap elevado en la línea de envasado
                  tipo: MEJORA
                  plantillaId: scrap-envasado
              noConformidad:
                value:
                  titulo: Equipos de medición sin calibración vigente
                  tipo: NO_CONFORMIDAD
                  noConformidad:
                    origen: AUDITORIA_INTERNA
                    norma: ISO 9001
                    requisito: 7.1.5
      responses:
        '201':
          description: A3 creado
          headers:
            Location:
              schema: { type: string }
              description: URL del A3 creado
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/InformeResumen'
        '400':
          $ref: '#/components/responses/Problema'
        '403':
          description: El usuario no es miembro del equipo
          content:
            application/problem+json:
              schema: { $ref: '#/components/schemas/Problema' }
        '404':
          description: Equipo o plantilla inexistente
          content:
            application/problem+json:
              schema: { $ref: '#/components/schemas/Problema' }

  /api/informes/{id}/transiciones:
    post:
      summary: Avanzar el A3 al siguiente estado PDCA
      description: >
        Intenta pasar el A3 al estado destino. El dominio valida todas las
        condiciones de la transición y, si alguna no se cumple, responde 422
        con la lista completa de faltantes. El paso a CERRADO solo lo puede
        hacer el facilitador, que nunca es el autor. En un A3 de No
        conformidad se exige además la corrección inmediata para pasar a
        ANALISIS y la verificación de eficacia para pasar a CERRADO.
      operationId: avanzarEstado
      tags: [Informes]
      parameters:
        - $ref: '#/components/parameters/InformeId'
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/TransicionRequest'
            examples:
              aImplementacion:
                value:
                  destino: IMPLEMENTACION
                  version: 7
      responses:
        '200':
          description: Transición realizada
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/InformeResumen'
        '403':
          description: El usuario no es miembro del equipo, o intenta cerrar sin ser el facilitador
          content:
            application/problem+json:
              schema: { $ref: '#/components/schemas/Problema' }
        '409':
          description: El A3 fue modificado por otra persona (versión desactualizada)
          content:
            application/problem+json:
              schema: { $ref: '#/components/schemas/Problema' }
        '422':
          description: No se cumplen las condiciones del método para avanzar
          content:
            application/problem+json:
              schema: { $ref: '#/components/schemas/ProblemaReglaA3' }

  /api/informes/{id}/secciones/{seccion}/revisiones:
    post:
      summary: Pedir una revisión al coach de IA
      description: >
        Revisa el contenido actual de la sección y devuelve observaciones.
        Si el contenido no cambió desde la última revisión, devuelve esa
        revisión (desdeCache = true) sin volver a llamar al modelo.
        El coach nunca modifica el A3.
      operationId: revisarSeccion
      tags: [Coach]
      parameters:
        - $ref: '#/components/parameters/InformeId'
        - name: seccion
          in: path
          required: true
          schema:
            type: string
            enum: [SITUACION_ACTUAL, OBJETIVO, CAUSA_RAIZ]
      responses:
        '201':
          description: Revisión realizada (o recuperada de la caché)
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Revision'
              examples:
                sinMetrica:
                  value:
                    revisionId: 0b7e2c1a-4f1d-4c55-9a3e-2d8f6b1c9e01
                    seccion: SITUACION_ACTUAL
                    desdeCache: false
                    versionPrompt: situacion-actual.v1
                    observaciones:
                      - id: 9a1f3e22-6b7c-4d1e-8f20-5c3b7a9d0e11
                        tipo: SIN_METRICA
                        severidad: ALTA
                        mensaje: La situación actual no tiene ningún dato medible.
                        pregunta: ¿Cuánto tarda hoy, en promedio, la primera revisión de un PR?
                        estado: PENDIENTE
        '403':
          description: El usuario no es miembro del equipo
          content:
            application/problem+json:
              schema: { $ref: '#/components/schemas/Problema' }
        '422':
          description: La sección está vacía y no hay nada que revisar
          content:
            application/problem+json:
              schema: { $ref: '#/components/schemas/Problema' }
        '429':
          description: Se superó el límite de revisiones por minuto o el presupuesto mensual
          headers:
            Retry-After:
              schema: { type: integer }
              description: Segundos hasta poder reintentar
          content:
            application/problem+json:
              schema: { $ref: '#/components/schemas/Problema' }
        '502':
          description: El proveedor de IA no respondió o devolvió una respuesta inválida dos veces
          content:
            application/problem+json:
              schema: { $ref: '#/components/schemas/Problema' }

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

  parameters:
    EquipoId:
      name: equipoId
      in: path
      required: true
      schema: { type: string, format: uuid }
    InformeId:
      name: id
      in: path
      required: true
      schema: { type: string, format: uuid }

  responses:
    Problema:
      description: Error de validación de la solicitud
      content:
        application/problem+json:
          schema: { $ref: '#/components/schemas/Problema' }

  schemas:
    EstadoA3:
      type: string
      enum: [BORRADOR, ANALISIS, IMPLEMENTACION, SEGUIMIENTO, CERRADO]

    TipoA3:
      type: string
      enum: [MEJORA, NO_CONFORMIDAD]

    Rubro:
      type: string
      maxLength: 20
      pattern: '^[A-Z_]+$'
      description: >
        Código de un preset de rubro (ver GET /api/rubros). Los rubros son
        configuración (ADR-010), por eso no se fijan como enum. Valores
        actuales: SOFTWARE, INDUSTRIA_AGRO, GESTION_SERVICIOS.
      example: INDUSTRIA_AGRO

    DatosNoConformidad:
      type: object
      required: [origen, norma, requisito]
      properties:
        origen:
          type: string
          enum: [AUDITORIA_INTERNA, AUDITORIA_EXTERNA, RECLAMO_CLIENTE, PROCESO, PROVEEDOR]
        norma:
          type: string
          maxLength: 40
          example: ISO 9001
        requisito:
          type: string
          maxLength: 20
          description: Número de cláusula o requisito, nunca el texto de la norma
          example: 7.1.5
        correccionInmediata:
          type: string
          maxLength: 2000
          description: Qué se hizo para contener la no conformidad (obligatoria para pasar a ANALISIS)

    CrearInformeRequest:
      type: object
      required: [titulo]
      properties:
        titulo:
          type: string
          minLength: 5
          maxLength: 150
        tipo:
          allOf:
            - $ref: '#/components/schemas/TipoA3'
          default: MEJORA
        plantillaId:
          type: string
          description: Identificador de una plantilla de ejemplo (opcional)
        noConformidad:
          allOf:
            - $ref: '#/components/schemas/DatosNoConformidad'
          description: Obligatorio si el tipo es NO_CONFORMIDAD; prohibido si es MEJORA

    TransicionRequest:
      type: object
      required: [destino, version]
      properties:
        destino:
          $ref: '#/components/schemas/EstadoA3'
        version:
          type: integer
          format: int64
          description: Versión del A3 que el cliente tiene (bloqueo optimista)

    InformeResumen:
      type: object
      required: [id, equipoId, titulo, tipo, rubro, estado, autorId, version]
      properties:
        id: { type: string, format: uuid }
        equipoId: { type: string, format: uuid }
        titulo: { type: string }
        tipo: { $ref: '#/components/schemas/TipoA3' }
        rubro: { $ref: '#/components/schemas/Rubro' }
        estado: { $ref: '#/components/schemas/EstadoA3' }
        autorId: { type: string, format: uuid }
        facilitadorId: { type: string, format: uuid, nullable: true }
        version: { type: integer, format: int64 }
        actualizadoEn: { type: string, format: date-time }
        avisos:
          type: array
          description: >
            Avisos que no bloquean la operación. Al crear una No conformidad,
            incluye las no conformidades abiertas del equipo sobre el mismo requisito.
          items: { $ref: '#/components/schemas/Aviso' }

    Aviso:
      type: object
      required: [tipo, mensaje]
      properties:
        tipo:
          type: string
          enum: [NC_ABIERTA_MISMO_REQUISITO]
        mensaje: { type: string }
        informeId:
          type: string
          format: uuid
          description: A3 relacionado (por ejemplo, la no conformidad abierta)

    Observacion:
      type: object
      required: [id, tipo, severidad, mensaje, pregunta, estado]
      properties:
        id: { type: string, format: uuid }
        tipo:
          type: string
          enum: [SIN_METRICA, OPINION_NO_HECHO, SOLUCION_COMO_PROBLEMA,
                 OBJETIVO_SIN_FECHA, OBJETIVO_SIN_META, OBJETIVO_ES_TAREA,
                 PORQUE_REPETIDO, SALTO_LOGICO, CULPA_PERSONA, SINTOMA_COMO_CAUSA]
        severidad:
          type: string
          enum: [ALTA, MEDIA, BAJA]
        mensaje: { type: string, maxLength: 500 }
        pregunta: { type: string, maxLength: 300 }
        estado:
          type: string
          enum: [PENDIENTE, ACEPTADA, DESCARTADA]

    Revision:
      type: object
      required: [revisionId, seccion, desdeCache, observaciones]
      properties:
        revisionId: { type: string, format: uuid }
        seccion:
          type: string
          enum: [SITUACION_ACTUAL, OBJETIVO, CAUSA_RAIZ]
        desdeCache: { type: boolean }
        versionPrompt: { type: string }
        observaciones:
          type: array
          maxItems: 8
          items: { $ref: '#/components/schemas/Observacion' }

    Problema:
      type: object
      properties:
        type: { type: string, format: uri }
        title: { type: string }
        status: { type: integer }
        detail: { type: string }
        instance: { type: string }

    ProblemaReglaA3:
      allOf:
        - $ref: '#/components/schemas/Problema'
        - type: object
          required: [faltantes]
          properties:
            faltantes:
              type: array
              items: { type: string }
```

## Ejemplos de uso

### Avanzar un A3 que todavía no cumple las condiciones

```http
POST /api/informes/5f0c9b7e-.../transiciones
Authorization: Bearer eyJhbGciOi...
Content-Type: application/json

{ "destino": "ANALISIS", "version": 3 }
```

```http
HTTP/1.1 422 Unprocessable Entity
Content-Type: application/problem+json

{
  "type": "https://raiza3.app/errores/regla-a3-incumplida",
  "title": "El A3 no cumple las condiciones para avanzar",
  "status": 422,
  "detail": "No se puede pasar de BORRADOR a ANALISIS.",
  "faltantes": [
    "La situación actual no tiene ninguna métrica con línea base.",
    "El objetivo no tiene fecha límite."
  ]
}
```

### Cerrar una No conformidad sin verificación de eficacia

```http
POST /api/informes/8c21a4d0-.../transiciones
Authorization: Bearer eyJhbGciOi...
Content-Type: application/json

{ "destino": "CERRADO", "version": 12 }
```

```http
HTTP/1.1 422 Unprocessable Entity
Content-Type: application/problem+json

{
  "type": "https://raiza3.app/errores/regla-a3-incumplida",
  "title": "El A3 no cumple las condiciones para avanzar",
  "status": 422,
  "detail": "No se puede pasar de SEGUIMIENTO a CERRADO.",
  "faltantes": [
    "Registrá la verificación de eficacia: quién la verificó, cuándo y con qué evidencia."
  ]
}
```

### Pedir una revisión sin haber cambiado la sección

```http
POST /api/informes/5f0c9b7e-.../secciones/CAUSA_RAIZ/revisiones
Authorization: Bearer eyJhbGciOi...
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "revisionId": "c41d...",
  "seccion": "CAUSA_RAIZ",
  "desdeCache": true,
  "versionPrompt": "causa-raiz.v1",
  "observaciones": [
    {
      "id": "e2a9...",
      "tipo": "CULPA_PERSONA",
      "severidad": "ALTA",
      "mensaje": "El 3.er porqué atribuye la causa a una persona ('el revisor se olvidó').",
      "pregunta": "¿Qué del sistema permitió que el olvido pasara inadvertido?",
      "estado": "PENDIENTE"
    }
  ]
}
```
