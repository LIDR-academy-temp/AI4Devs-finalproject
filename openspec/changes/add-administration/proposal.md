# Proposal

> **Fase 2.** Este cambio está aplazado a después del MVP (§4.3 del PRD). No se implementa hasta que el MVP esté terminado. Los cambios del MVP son `add-email-auth`, `add-dive-records`, `add-dive-photos`, `add-my-dives`, `add-dive-discovery` y `add-dive-sharing`.

## Why

Con contenido público y compartible hace falta alguien que pueda retirar lo inapropiado y apartar a quien abusa, sin tocar nunca lo privado. Este cambio añade el rol de administrador, la moderación de inmersiones (ocultar, volver a mostrar y eliminar), el listado de inmersiones ocultas, la gestión de usuarios con bloqueo y desbloqueo, y lo que ve un usuario bloqueado. Es la épica **E7 — Administración**.

**Cubre:**
- épica E7, historias **HU-60 a HU-67** y **HU-78**, y los requisitos **RF-48 a RF-54**, **RF-62** y **RF-63**, más **RF-8** y **RF-28**;
- los criterios que las épicas anteriores dejaron para E7:

| Épica | Criterios |
|---|---|
| E1 | HU-11 entera, HU-05 CA-5, HU-06 CA-5, HU-07 CA-6, HU-09 CA-8 y HU-12 CA-11 |
| E2 | HU-26 CA-9 y CA-12, HU-27 CA-7, HU-28 CA-8 y HU-29 CA-5 |
| E3 | HU-31 CA-3 y CA-4, HU-32 CA-3 y HU-37 |
| E4 | HU-38 CA-4 y CA-5, HU-42 CA-8, HU-43 CA-3 y CA-7, HU-44 CA-2 y HU-45 CA-9 |
| E5 | HU-47 CA-12, HU-49 CA-11 y HU-52 CA-3, CA-4 y CA-7 |
| E6 | HU-55 CA-2, CA-5 y CA-6, HU-58 CA-8 y HU-59 CA-3, CA-4 y CA-11 |

**Depende de** `add-dive-sharing` y, a través de él, de los cambios de E1 a E6.

## What Changes

- **Rol de administrador** (HU-60):
  - lo asigna y lo retira el equipo fuera de la aplicación, con un script del backend. Toda cuenta nueva es de buceador;
  - solo el administrador ve y usa la administración. Para cualquier otro, sus pantallas son «página no encontrada» y sus acciones no se realizan por ninguna vía;
  - si se le retira el rol, deja de tenerlo en su siguiente acción;
  - el administrador sigue siendo un buceador: registra inmersiones, da «me gusta», guarda favoritas y puede darse de baja, aunque sea el único.
- **Moderar inmersiones** (HU-61 a HU-63), solo **públicas y de otros**:
  - **ocultar** desde la ficha, sin confirmación. Sigue oculta aunque el autor la edite o cambie su visibilidad, y no se borra nada;
  - **volver a mostrar** desde la ficha de moderación o desde el listado de ocultas, sin confirmación. Recupera sus «me gusta», favoritas y enlaces;
  - **eliminar** de forma definitiva, con una confirmación que indica el título, el autor y que no se puede deshacer;
  - ninguna acción avisa al autor. Las tres se pueden repetir sin error si otro administrador ya la ha hecho, y si la inmersión ha pasado a privada o se ha eliminado entretanto, se indica que no está disponible.
- **Efectos de ocultar en el resto de la aplicación**:
  - una oculta deja de verse en el feed, la búsqueda, el mapa, las favoritas, la lista de países y los enlaces compartidos, y no se puede compartir;
  - su autor la sigue viendo en su listado, su mapa y su ficha, marcada como «oculta por moderación» con una explicación y sin el motivo (RF-28, HU-37).
- **Listado de inmersiones ocultas** (HU-78): las públicas ocultas de cualquier administrador, la ocultada más recientemente primero. Indica si el autor está bloqueado. Desde él se abre la ficha completa, marcada como oculta, para volver a mostrarla o eliminarla.
- **Privadas fuera de la administración** (HU-64): el administrador no ve, no lista, no cuenta y no modera las privadas de otros, tampoco por su dirección directa, sus fotos ni bloqueando a su autor. Una oculta que pasa a privada sale del listado de ocultas y vuelve, todavía oculta, si vuelve a ser pública.
- **Listado de usuarios** (HU-65):
  - nombre de usuario, nombre visible, email, si está bloqueado y si es administrador, nunca la contraseña;
  - búsqueda por los tres primeros sin distinguir mayúsculas ni acentos, filtro «solo bloqueados», orden por nombre de usuario y carga por partes;
  - desde cada usuario, sus inmersiones públicas, las ocultas marcadas, también si está bloqueado, para moderarlas sin darles «me gusta» ni guardarlas.
- **Bloquear y desbloquear** (HU-66, HU-67):
  - bloquear pide una confirmación que indica a quién y qué efectos tiene. No se puede bloquear a uno mismo ni a otro administrador;
  - el bloqueado pierde la sesión en todos sus dispositivos en su siguiente acción y no puede entrar por ninguna vía;
  - sus inmersiones públicas dejan de verse y él deja de aparecer en la búsqueda. Sus «me gusta» siguen contando y no se borra nada;
  - desbloquear no pide confirmación y lo devuelve todo, salvo las ocultas, que siguen ocultas;
  - ninguna de las dos acciones avisa al usuario.
- **Usuario bloqueado** (HU-11): al entrar con la contraseña correcta, o en su siguiente acción con sesión, ve que su cuenta está bloqueada y cómo contactar con el equipo. Con una contraseña incorrecta ve el mensaje general. No puede registrarse de nuevo con su email ni darse de baja desde la aplicación. Un enlace compartido le muestra la vista previa como a cualquier visitante.
- La cabecera muestra **«Administración»** solo a los administradores.

## Capabilities

### New Capabilities
- `admin-access`: el rol de administrador, quién accede a la administración y el administrador como buceador.
- `dive-moderation`: ocultar, volver a mostrar y eliminar inmersiones, sus efectos en el resto de la aplicación, lo que ve el autor de una oculta, el listado de ocultas y los límites con las privadas.
- `user-administration`: el listado de usuarios, sus inmersiones públicas, y bloquear y desbloquear.
- `blocked-account`: lo que le pasa y lo que ve un usuario bloqueado.

### Modified Capabilities
- Ninguna en `openspec/specs/`. Este cambio amplía la definición de visibilidad de `add-dive-discovery`, que usan también `add-social-interactions` y `add-dive-sharing`, y añade el estado «oculta por moderación» a `add-my-dives`. Esas especificaciones aún no están archivadas.

## Impact

- **Base de datos**: `User.role` (`USER` o `ADMIN`), `User.blockedAt`, `Dive.hiddenAt` e índices para el listado de ocultas y la búsqueda por email.
- **Backend**:
  - módulo `admin` con su guarda, que responde 404 a quien no es administrador;
  - rutas de moderación, de listados y de bloqueo bajo `/api/admin`;
  - `visibility.ts` ampliado con las ocultas y los autores bloqueados;
  - comprobación del bloqueo en la sesión, el inicio de sesión con email y con Google, y la baja;
  - script `admin:set-role`.
- **Frontend**:
  - pantallas `/admin/users`, `/admin/users/[id]`, `/admin/hidden` y `/admin/dives/[id]`;
  - panel de moderación en la ficha;
  - estado «oculta por moderación» en el listado, el mapa y la ficha propios;
  - pantalla `/account-blocked`;
  - textos en los dos idiomas.
- **Configuración**: ninguna nueva. Se reutiliza `SUPPORT_EMAIL` de `add-email-auth`, la dirección de contacto que verá también un usuario bloqueado.
- **Dependencias**: ninguna nueva.

## Fuera de este cambio

- Dar o quitar el rol desde la aplicación, el motivo de una moderación y avisar al autor o al usuario: fuera del MVP o descartados por el PRD.
- Darse de baja estando bloqueado (HU-11 CA-7): se pide al equipo por la dirección de contacto (Q-3 de E1).
- Un registro de quién moderó o bloqueó: no lo pide el PRD.
