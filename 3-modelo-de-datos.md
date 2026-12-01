# 3. Modelo de datos

[← Volver al índice](./readme.md)

La Plataforma persiste sus datos en **PostgreSQL**, organizados en dos schemas de un mismo modelo:

- **`application_management`**: compañías, usuarios, aplicaciones, módulos, permisos, grupos y etiquetas.
- **`plataforma`**: configuración de integración de las aplicaciones, SSO por compañía, sesiones de refresco y configuración de embebido.

### **3.1. Diagrama del modelo de datos:**

```mermaid
erDiagram
    %% ===== application_management =====
    tbl_company {
        uuid company_id PK
        varchar name "NOT NULL"
        varchar nit "NOT NULL"
        varchar business_name "Razón social, NOT NULL"
        varchar email "NOT NULL"
        varchar address "NULL"
        varchar country_code "Indicativo telefónico"
        varchar phone "NOT NULL"
        varchar country "NULL, prevalece sobre country_code"
        boolean status "NULL = activa"
        varchar prefix "NULL, slug de la compañía"
        varchar customer "NULL"
        text logo_light "SVG"
        text logo_dark "SVG"
        text logo_platform_light
        text logo_platform_dark
        timestamp last_modified_date
        varchar last_modified_user
    }

    tbl_user {
        uuid user_id PK
        uuid company_id FK
        varchar name "NOT NULL"
        varchar last_name "NULL"
        varchar email "NOT NULL, se compara en minúsculas"
        boolean status "NOT NULL"
        boolean is_admin "Administrador global"
        boolean is_admin_companies "NULL = false"
        boolean is_admin_solutions "NULL = false"
        varchar country_code "NULL"
        varchar phone "NULL"
    }

    tbl_app {
        uuid app_id PK
        varchar name UK "NOT NULL"
        text description "NULL"
        text logo "NULL"
        text positive_logo "NULL"
        text negative_logo "NULL"
        text metadata "NULL, JSON en texto"
        varchar environment "NULL"
    }

    tbl_company_app {
        uuid company_id PK,FK
        uuid app_id PK,FK
    }

    tbl_module {
        uuid module_id PK
        varchar name "NOT NULL, catálogo global"
    }

    tbl_app_module {
        uuid app_id PK,FK
        uuid module_id PK,FK
    }

    tbl_permission {
        uuid permission_id PK
        uuid module_id FK
        varchar name "NOT NULL"
    }

    tbl_usergroup {
        uuid usergroup_id PK
        uuid company_id FK
        varchar name "NOT NULL"
        text description "NULL"
        boolean is_visible "NULL = visible"
        timestamp last_modified_date
        varchar last_modified_user
    }

    tbl_user_usergroup {
        uuid user_id PK,FK
        uuid usergroup_id PK,FK
        varchar creation_user
        varchar last_modified_user
    }

    tbl_usergroup_permission {
        uuid usergroup_id PK,FK
        uuid permission_id PK,FK
        uuid app_id PK,FK
        varchar creation_user
        varchar last_modified_user
    }

    tbl_app_label {
        uuid app_label_id PK
        uuid app_id FK
        varchar label "NOT NULL"
    }

    tbl_app_value_label {
        uuid app_value_label_id PK
        uuid app_label_id FK
        varchar value "NOT NULL"
    }

    tbl_user_app_value_label {
        uuid user_id PK,FK
        uuid app_label_id PK,FK
        varchar value PK "Texto del valor"
        varchar creation_user
        varchar last_modified_user
    }

    %% ===== plataforma =====
    application_settings {
        uuid app_id PK,FK
        varchar(120) code UK "NOT NULL"
        text integration_url "NULL"
        varchar(10) status "NOT NULL, DEFAULT active, CHECK active|inactive|draft"
        varchar(10) sign_in "NOT NULL, DEFAULT link, CHECK link|saml|jwt|embed"
        timestamptz updated_at "NOT NULL, DEFAULT now()"
        text updated_by "NULL"
    }

    company_sso {
        uuid company_id PK,FK
        uuid tenant_id "NOT NULL, tenant de Entra ID"
        boolean enabled "NOT NULL, DEFAULT true"
        timestamptz updated_at "NOT NULL, DEFAULT now()"
        text updated_by "NULL"
    }

    refresh_session {
        uuid id PK "DEFAULT gen_random_uuid()"
        char(64) token_hash UK "NOT NULL, SHA-256 de la cookie"
        uuid user_id FK "NOT NULL, indexado"
        timestamptz expires_at "NOT NULL"
        timestamptz revoked_at "NULL"
        timestamptz created_at "NOT NULL, DEFAULT now()"
    }

    embed_config {
        uuid app_id PK,FK
        uuid company_id PK,FK
        text studio_origin "NOT NULL"
        text app_ref "NOT NULL"
        bytea account_token "NOT NULL, pgp_sym_encrypt"
        boolean enabled "NOT NULL, DEFAULT false"
        integer version "NOT NULL, DEFAULT 1"
        timestamptz updated_at "NOT NULL, DEFAULT now()"
        text updated_by "NULL"
    }

    tbl_company ||--o{ tbl_user : "tiene"
    tbl_company ||--o{ tbl_usergroup : "tiene"
    tbl_company ||--o{ tbl_company_app : "contrata"
    tbl_app ||--o{ tbl_company_app : "se asocia a"
    tbl_app ||--o{ tbl_app_module : "agrupa"
    tbl_module ||--o{ tbl_app_module : "está en"
    tbl_module ||--o{ tbl_permission : "define"
    tbl_user ||--o{ tbl_user_usergroup : "pertenece a"
    tbl_usergroup ||--o{ tbl_user_usergroup : "contiene"
    tbl_usergroup ||--o{ tbl_usergroup_permission : "otorga"
    tbl_permission ||--o{ tbl_usergroup_permission : "se otorga en"
    tbl_app ||--o{ tbl_usergroup_permission : "en la app"
    tbl_app ||--o{ tbl_app_label : "define"
    tbl_app_label ||--o{ tbl_app_value_label : "admite"
    tbl_app_label ||--o{ tbl_user_app_value_label : "se asigna"
    tbl_user ||--o{ tbl_user_app_value_label : "tiene"
    tbl_app ||--o| application_settings : "configura"
    tbl_company ||--o| company_sso : "SSO de"
    tbl_user ||--o{ refresh_session : "sesiones de"
    tbl_app ||--o{ embed_config : "embebe"
    tbl_company ||--o{ embed_config : "para"
```

### **3.2. Descripción de entidades principales:**

#### Schema `application_management`

##### `tbl_company`: compañía cliente (tenant)

Unidad de aislamiento: usuarios, grupos y aplicaciones contratadas cuelgan de una compañía.

| Atributo | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `company_id` | uuid | PK | Identificador |
| `name` | varchar | NOT NULL | Nombre comercial |
| `nit` | varchar | NOT NULL | NIT |
| `business_name` | varchar | NOT NULL | Razón social |
| `email` | varchar | NOT NULL | Correo de contacto |
| `address` | varchar | NULL | Dirección |
| `country_code` | varchar | | Indicativo del teléfono |
| `phone` | varchar | NOT NULL | Teléfono |
| `country` | varchar | NULL | País. Si tiene valor, prevalece sobre `country_code` |
| `status` | boolean | NULL | `false` = inactiva. `NULL` se trata como activa |
| `prefix` | varchar | NULL | Prefijo o slug de la compañía |
| `customer` | varchar | NULL | Cliente externo asociado |
| `logo_light`, `logo_dark` | text | NULL | Logos SVG de la compañía |
| `logo_platform_light`, `logo_platform_dark` | text | NULL | Logos para la Plataforma |
| `last_modified_date`, `last_modified_user` | timestamp, varchar | | Auditoría |

**Relaciones:** 1:N con `tbl_user` y `tbl_usergroup`. N:M con `tbl_app` a través de `tbl_company_app`. 1:0..1 con `company_sso`. 1:N con `embed_config`.

##### `tbl_user`: usuario

| Atributo | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `user_id` | uuid | PK | Identificador |
| `company_id` | uuid | FK → `tbl_company` | Compañía a la que pertenece |
| `name` | varchar | NOT NULL | Nombre |
| `last_name` | varchar | NULL | Apellido |
| `email` | varchar | NOT NULL | Correo, la llave del login SSO. Se compara en minúsculas |
| `status` | boolean | NOT NULL | `true` activo, `false` inactivo |
| `is_admin` | boolean | | Administrador global |
| `is_admin_companies` | boolean | NULL (= `false`) | Administrador de compañías |
| `is_admin_solutions` | boolean | NULL (= `false`) | Administrador de soluciones |
| `country_code`, `phone` | varchar | NULL | Teléfono |

**Relaciones:** N:1 con `tbl_company`. N:M con `tbl_usergroup` a través de `tbl_user_usergroup`. 1:N con `tbl_user_app_value_label` y con `refresh_session`.

##### `tbl_app`: aplicación o solución

| Atributo | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `app_id` | uuid | PK | Identificador |
| `name` | varchar | NOT NULL, UNIQUE | Nombre |
| `description` | text | NULL | Descripción |
| `logo`, `positive_logo`, `negative_logo` | text | NULL | Logos |
| `metadata` | text | NULL | JSON que recibe la app embebida (p. ej. `{"app_id":16}`) |
| `environment` | varchar | NULL | Ambiente (p. ej. `Dev`) |

**Relaciones:** N:M con `tbl_company` (`tbl_company_app`) y con `tbl_module` (`tbl_app_module`). 1:N con `tbl_app_label` y `embed_config`. 1:0..1 con `application_settings`.

##### `tbl_company_app`: aplicaciones contratadas por una compañía

Tabla puente N:M. Clave compuesta (`company_id` FK → `tbl_company`, `app_id` FK → `tbl_app`). Una aplicación solo da acceso si está asociada a la compañía.

##### `tbl_module`: módulo

| Atributo | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `module_id` | uuid | PK | Identificador |
| `name` | varchar | NOT NULL | Nombre. Es un catálogo **global**: un módulo puede estar en varias apps |

Un módulo dentro de una app se identifica como `{app_id}:{module_id}`.

##### `tbl_app_module`: módulos de una aplicación

Tabla puente N:M. Clave compuesta (`app_id` FK → `tbl_app`, `module_id` FK → `tbl_module`).

##### `tbl_permission`: permiso de un módulo

| Atributo | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `permission_id` | uuid | PK | Identificador |
| `module_id` | uuid | FK → `tbl_module` | Módulo al que pertenece |
| `name` | varchar | NOT NULL | Nombre (p. ej. `Analizar`) |

**Relaciones:** N:1 con `tbl_module`. 1:N con `tbl_usergroup_permission`.

##### `tbl_usergroup`: grupo de usuarios de una compañía

| Atributo | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `usergroup_id` | uuid | PK | Identificador |
| `company_id` | uuid | FK → `tbl_company` | Compañía dueña del grupo |
| `name` | varchar | NOT NULL | Nombre |
| `description` | text | NULL | Descripción |
| `is_visible` | boolean | NULL (= visible) | `false`: el grupo da accesos, pero no se lista en la administración |
| `last_modified_date`, `last_modified_user` | timestamp, varchar | | Auditoría |

##### `tbl_user_usergroup`: miembros de un grupo

Tabla puente N:M entre `tbl_user` y `tbl_usergroup`. Clave compuesta (`user_id`, `usergroup_id`) más auditoría (`creation_user`, `last_modified_user`).

##### `tbl_usergroup_permission`: permisos que otorga un grupo

Relación ternaria entre grupo, permiso y aplicación.

| Atributo | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `usergroup_id` | uuid | PK compuesta, FK → `tbl_usergroup` | Grupo |
| `permission_id` | uuid | PK compuesta, FK → `tbl_permission` | Permiso otorgado |
| `app_id` | uuid | PK compuesta, FK → `tbl_app` | App en la que se otorga |
| `creation_user`, `last_modified_user` | varchar | | Auditoría |

##### `tbl_app_label`: etiqueta de una aplicación

| Atributo | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `app_label_id` | uuid | PK | Identificador |
| `app_id` | uuid | FK → `tbl_app` | App que la define |
| `label` | varchar | NOT NULL | Nombre de la etiqueta |

##### `tbl_app_value_label`: valores posibles de una etiqueta

| Atributo | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `app_value_label_id` | uuid | PK | Identificador |
| `app_label_id` | uuid | FK → `tbl_app_label` | Etiqueta |
| `value` | varchar | NOT NULL | Valor (tag) |

##### `tbl_user_app_value_label`: etiquetas asignadas a un usuario

| Atributo | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `user_id` | uuid | PK compuesta, FK → `tbl_user` | Usuario |
| `app_label_id` | uuid | PK compuesta, FK → `tbl_app_label` | Etiqueta |
| `value` | varchar | PK compuesta, NOT NULL | **Texto** del valor asignado. Si ya no está en el catálogo, se marca `inactive` |
| `creation_user`, `last_modified_user` | varchar | | Auditoría |

#### Schema `plataforma`

##### `application_settings`: configuración de integración de cada aplicación

| Atributo | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `app_id` | uuid | PK, FK → `tbl_app` | Aplicación |
| `code` | varchar(120) | NOT NULL, UNIQUE | Código estable de la app (p. ej. `orquestador_next`) |
| `integration_url` | text | NULL | URL de integración. Sin URL, la app no está disponible en el home |
| `status` | varchar(10) | NOT NULL, DEFAULT `'active'`, CHECK `active`/`inactive`/`draft` | Estado |
| `sign_in` | varchar(10) | NOT NULL, DEFAULT `'link'`, CHECK `link`/`saml`/`jwt`/`embed` | Modo de inicio de sesión en la app |
| `updated_at` | timestamptz | NOT NULL, DEFAULT `now()` | Última modificación |
| `updated_by` | text | NULL | Autor de la modificación |

**Relación:** 1:0..1 con `tbl_app`. Sin fila, la app usa su nombre como código, queda `active`, abre como `link` y no tiene URL de integración.

##### `company_sso`: tenant de Microsoft Entra ID de cada compañía

| Atributo | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `company_id` | uuid | PK, FK → `tbl_company` | Compañía |
| `tenant_id` | uuid | NOT NULL | `tid` del directorio. Un idToken de otro tenant no abre sesión |
| `enabled` | boolean | NOT NULL, DEFAULT `true` | SSO habilitado |
| `updated_at` | timestamptz | NOT NULL, DEFAULT `now()` | Última modificación |
| `updated_by` | text | NULL | Autor |

**Relación:** 1:0..1 con `tbl_company`.

##### `refresh_session`: sesiones de refresco

| Atributo | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `id` | uuid | PK, DEFAULT `gen_random_uuid()` | Identificador |
| `token_hash` | char(64) | NOT NULL, UNIQUE | SHA-256 de la cookie. **Nunca se guarda el valor** |
| `user_id` | uuid | NOT NULL, FK → `tbl_user`, índice `refresh_session_user_idx` | Usuario dueño |
| `expires_at` | timestamptz | NOT NULL | Vencimiento |
| `revoked_at` | timestamptz | NULL | Revocación (logout o rotación) |
| `created_at` | timestamptz | NOT NULL, DEFAULT `now()` | Creación |

**Relación:** N:1 con `tbl_user`. Una sesión es válida si no está revocada y no ha vencido.

##### `embed_config`: Secure Embed de DronaHQ por aplicación y compañía

| Atributo | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| `app_id` | uuid | PK compuesta, FK → `tbl_app` | Aplicación |
| `company_id` | uuid | PK compuesta, FK → `tbl_company` | Compañía |
| `studio_origin` | text | NOT NULL | Origen del studio de DronaHQ |
| `app_ref` | text | NOT NULL | Referencia de la app en DronaHQ |
| `account_token` | bytea | NOT NULL | Token cifrado con `pgp_sym_encrypt`. La clave (`EMBED_TOKEN_KEY`) vive solo en el backend |
| `enabled` | boolean | NOT NULL, DEFAULT `false` | Habilitado |
| `version` | integer | NOT NULL, DEFAULT `1` | Versión (concurrencia optimista) |
| `updated_at` | timestamptz | NOT NULL, DEFAULT `now()` | Última modificación |
| `updated_by` | text | NULL | Autor |

#### Regla de acceso

Un usuario alcanza una aplicación si un grupo **de su misma compañía** le da al menos un permiso de un módulo **asociado a la aplicación**, y la aplicación está **asociada a la compañía** y `active` en `application_settings`:

```text
tbl_user → tbl_user_usergroup → tbl_usergroup (misma company_id)
  → tbl_usergroup_permission → tbl_permission → tbl_module
  → tbl_app_module (app y módulo asociados)
  → tbl_company_app (app asociada a la compañía)
  → tbl_app (+ application_settings.status = 'active')
```

El administrador global (`is_admin`) alcanza todas las aplicaciones asociadas a la compañía que gestiona.
