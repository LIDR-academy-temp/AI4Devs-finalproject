# ADR-0055: Seguridad con OWASP MASVS: perfil MAS-L1 más privacidad

- **Estado:** Aceptada; ampliada por [ADR-0120](https://github.com/palices/daspot/blob/develop/docs/adr/0120-revision-de-seguridad-cada-15-dias.md) (revisión con agente, completa cada 15 días)
- **Fecha:** 2026-11-13
- **Seguimiento:** [`docs/seguridad/owasp/`](https://github.com/palices/daspot/blob/develop/docs/seguridad/owasp/README.md)

## Contexto

DaSpot trabaja con datos sensibles del usuario: **ubicaciones** (spots, rutas, GPS de toda la galería), **fotos y vídeos** y **horarios** (lo que está en marcha y desde cuándo). El PRD promete que no salen del móvil salvo lo que el usuario publica. Además, la app se prepara para publicarse en Google Play (T16) y, más adelante, para compartir y subir a la nube (T8, T13 y la mini web del PRD).

Hasta ahora no había una referencia común para revisar la seguridad ni un sitio donde apuntar lo encontrado. OWASP mantiene para apps móviles:

- **MASVS v2.1**: los controles, en 8 grupos;
- **MASTG**: cómo se prueban;
- **Mobile Top 10 (2024)**: los riesgos más comunes.

MASVS define tres perfiles de verificación:

- **MAS-L1:** seguridad básica;
- **MAS-L2:** defensa en profundidad, para apps con datos muy sensibles o cuentas;
- **MAS-R:** resistencia a la ingeniería inversa y a la manipulación.

## Decisión

- **Referencia:** OWASP MASVS v2.1, con las pruebas de MASTG y el Mobile Top 10 (2024) como vista rápida.
- **Perfil objetivo:** **MAS-L1 en todos los grupos y, además, todo MASVS-PRIVACY.**
  - Privacidad aparte porque es lo más importante de DaSpot: ubicaciones, fotos y horarios.
  - **MAS-L2 no**, por ahora: no hay cuentas, ni servidor, ni datos fuera del móvil. Por eso no se cifra el SQLite ni se bloquean las capturas de pantalla. Basta el aislamiento de Android.
  - **MAS-R no aplica:** el APK no guarda secretos, pagos ni lógica que proteger. Solo se aplican las buenas prácticas básicas de publicación: firma con clave propia (S4) y R8 (S5).
- **Seguimiento** en `docs/seguridad/owasp/`:
  - un fichero por grupo de MASVS (`masvs/`), con el estado de cada control (Cumple, Parcial, No cumple, No aplica, Sin revisar) y su evidencia;
  - el Mobile Top 10;
  - una lista de comprobación antes de publicar;
  - los controles de servidor y nube para cuando existan.
- **Hallazgos:** un fichero por hallazgo, `S<n>-<descripcion>.md`, en `docs/seguridad/owasp/hallazgos/`, con severidad y estado, como los problemas (P) y las ideas (T). Si arreglar uno cambia lo que ve o hace el usuario, se pregunta antes (regla H1).
- **Cuándo se revisa:**
  - al tocar permisos, almacenamiento, red, enlaces `daspot://`, notificaciones o dependencias;
  - antes de cada publicación;
  - al cambiar de SDK de Expo o de versión de MASVS.

  `CLAUDE.md` lo recoge.
- **Cuándo se sube a MAS-L2:** cuando entre la primera pieza con cuentas o datos en la nube (identidad del dueño, T8, T13, mini web o copia de seguridad). En ese momento se crea un ADR que sustituya a este en lo que cambie. Entonces se valorarán:
  - cifrar el SQLite con la clave en el Keystore;
  - fijar la identidad (*pinning*) de los servidores propios;
  - un nivel de ASVS para el servidor.

## Alternativas consideradas

- **Sin estándar, revisar a ojo:** sin lista común, cada revisión mira cosas distintas y no queda rastro de lo comprobado.
- **MAS-L2 desde ya:** cifrar el SQLite y bloquear capturas cuesta trabajo y rendimiento, y no protege de nada que el aislamiento de Android no cubra hoy. Tiene sentido cuando haya cuentas o nube.
- **Incluir MAS-R:** detectar root, ofuscar a fondo o impedir la depuración no protege datos del usuario en DaSpot y complica la app y su mantenimiento.
- **Solo el Mobile Top 10:** sirve para una vista rápida, pero no tiene controles comprobables uno a uno como MASVS.

## Consecuencias

- La seguridad y la privacidad tienen una lista concreta y un estado visible por grupo. La primera revisión (2026-11-12 y 2026-11-13, solo leyendo código) dejó los hallazgos S1–S11.
- Antes de publicar en Google Play hay que cerrar o aceptar, como mínimo:
  - S4: firma propia;
  - S7: permisos de más;
  - S9: política de privacidad;
  - una decisión sobre S1 (copia de seguridad de Android).
- Cada pieza nueva que toque datos, red o permisos añade trabajo de documentación: revisar su grupo y apuntar hallazgos.
- Queda pendiente pasar las pruebas en el móvil (tráfico real, enlaces con valores raros, `logcat` de la versión release, permisos del APK final), que hoy están como casillas sin marcar en cada fichero de `masvs/`.

