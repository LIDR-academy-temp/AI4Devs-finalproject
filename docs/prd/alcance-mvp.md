# Alcance del MVP — ScubaLog

| Campo | Valor |
|---|---|
| Producto | ScubaLog |
| Fecha | 2026-11-29 |
| Estado | Consensuado (actualizado tras la revisión adversarial del PRD) |
| Documento relacionado | [`scubalog-mvp.md`](./scubalog-mvp.md) |

Este documento recoge el alcance acordado del MVP y sirve de base para el PRD. Se queda a nivel de producto: no define stack ni arquitectura.

---

## 1. Problema

Los buceadores no tienen un lugar sencillo y centralizado donde **guardar el historial de sus inmersiones**, **revisarlas cuando quieran** y **verlas en un mapa**. Tampoco tienen una forma fácil de **compartirlas** ni de **descubrir dónde han buceado otros** cuando preparan sus próximas inmersiones o viajes.

## 2. Usuarios

| Rol | Qué puede hacer |
|---|---|
| **Buceador** (usuario registrado) | Registra sus inmersiones y decide en cada una si es pública o privada. Explora las inmersiones públicas de otros, les da "me gusta", las guarda como favoritas y comparte sus inmersiones públicas. |
| **Administrador** | Oculta, vuelve a mostrar o elimina inmersiones **públicas**; no puede ver las privadas. Consulta usuarios y los bloquea o desbloquea. |
| **Visitante** (no registrado) | Se registra o inicia sesión. Solo puede ver la **vista previa pública** (título, primera imagen y país) de una inmersión que le han compartido. |

**Buceador objetivo del MVP:** quien quiere registrar sus inmersiones a partir de ahora. Sin importar logs, un historial largo tendría que introducirse a mano.

## 3. Propuesta de valor

- **Para el buceador:** su diario de inmersiones siempre a mano en el móvil, con fotos, vídeo y ubicación en el mapa, y con control sobre qué es público y qué es privado.
- **Para descubrir destinos:** un feed, una búsqueda por usuario y un mapa con inmersiones reales de otros buceadores, filtrables por país, que sirven como inspiración para el próximo viaje.
- **Para compartir:** la inmersión se envía por WhatsApp o Facebook con título, foto y país. Para ver la ficha completa hay que registrarse, lo que puede atraer nuevos usuarios.

## 4. Alcance (incluido en el MVP)

### 4.1 Cuenta y acceso
- Registro e inicio de sesión con **email y contraseña** o con **Google**. Un email corresponde a una sola cuenta, aunque se entre con los dos métodos.
- **Nombre de usuario único** y nombre visible.
- Recuperar la contraseña por email.
- Darse de baja y borrar los datos (RGPD).
- Todo el contenido requiere sesión, salvo la vista previa pública de una inmersión compartida.

### 4.2 Registro de inmersiones
El buceador puede crear, ver, editar y eliminar sus propias inmersiones.

| Campo | Obligatorio | Notas |
|---|---|---|
| Título | Sí | Se usa para buscar en el feed. |
| Ubicación | Sí | Se busca un lugar por nombre y se ajusta el punto en el mapa. |
| País | Automático | El del punto. Si está en el mar, el de la costa más cercana. |
| Fecha | Sí | |
| Hora | No | |
| Duración | Sí | En minutos. |
| Profundidad máxima | Sí | En metros. |
| Tipo de gas | Sí | Aire; Nitrox con % de oxígeno; Trimix con % de oxígeno y % de helio. |
| Visibilidad | Sí | **Pública por defecto**. Se puede cambiar a privada. |
| Centro de buceo | No | |
| Compañero de buceo | No | |
| Notas | No | Texto libre. |
| Imágenes | No | Máximo 5, de hasta 5 MB cada una. Se aceptan las fotos tal como salen del móvil, incluido HEIC. |
| Vídeo | No | Enlace de YouTube o Vimeo, que se reproduce dentro de la ficha. |

### 4.3 Mis inmersiones
- Listado de las inmersiones propias. Cada una indica si es pública, privada u oculta por moderación.
- Mapa con todas las inmersiones propias.
- Ficha detallada con datos, país, imágenes, reproductor de vídeo y número de "me gusta".

### 4.4 Descubrir inmersiones de otros
Solo se muestran inmersiones **públicas de otros usuarios**.
- **Feed:** ordenado por fecha de la inmersión, de la más reciente a la más antigua. Se puede filtrar por **país** y por **texto del título**.
- **Búsqueda por usuario:** por nombre de usuario o nombre visible.
- **Mapa:** con las inmersiones públicas de otros.

### 4.5 Interacción social
- Dar o quitar **"me gusta"** a inmersiones de otros.
- Guardar inmersiones de otros como **favoritas** y consultar el listado.

### 4.6 Compartir
- Se comparte en **WhatsApp** y **Facebook**. **Solo se comparten inmersiones públicas.**
- El enlace muestra una **vista previa pública** con el título, la primera imagen y el país. Para ver la ficha completa hay que registrarse o iniciar sesión.

### 4.7 Administración
- Ocultar, volver a mostrar o eliminar inmersiones públicas. El autor ve su inmersión marcada como "oculta por moderación".
- Consultar usuarios y bloquearlos o desbloquearlos. Mientras un usuario está bloqueado, sus inmersiones públicas no se muestran.

### 4.8 Requisitos generales
- **Mobile first y responsive.** Funciona en Chrome, Safari, Firefox y Edge.
- **Idiomas:** español e inglés. El idioma inicial se elige según el navegador.
- **Accesibilidad:** WCAG 2.1 AA.
- **Privacidad:** una inmersión privada solo la ve su autor; ni siquiera el administrador.
- **Mapas:** Google Maps.
- **Medición:** se cuentan los registros, las inmersiones creadas, las veces que se pulsa "compartir" y los registros que llegan desde una vista previa.

## 5. NO-alcance (fuera del MVP)

- Importar o subir logs de ordenadores de buceo.
- Subir archivos de vídeo, o enlazar vídeos de plataformas distintas a YouTube y Vimeo.
- Compartir en Instagram.
- Seguir a otros usuarios.
- Comentarios en las inmersiones.
- Denunciar inmersiones o usuarios.
- Notificaciones de cualquier tipo.
- Que el administrador vea o modere inmersiones privadas.
- Dar "me gusta" o guardar como favoritas las propias inmersiones.
- Campos de temperatura del agua y visibilidad.
- Unidades imperiales (pies).
- Zonas por debajo del país.
- Ver la ficha completa sin estar registrado.
- Compartir inmersiones privadas.
- Idiomas distintos al español y al inglés.
- Aplicaciones móviles nativas.

---

**Éxito del MVP:** que los flujos principales los complete de principio a fin un buceador real sin ayuda. El detalle está en el §9 del PRD.
