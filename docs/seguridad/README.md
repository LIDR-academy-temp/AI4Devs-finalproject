# Seguridad y privacidad

Aquí reúno la parte de seguridad que he seleccionado del proyecto de origen. La idea es que cada revisión deje una evidencia concreta y que las decisiones de seguridad se puedan seguir desde los prompts hasta la lista de antes de producción. La matriz de reglas es la malla que conecta esas comprobaciones.

## Criterio que uso

- **OWASP MASVS v2.1**, con el perfil **MAS-L1 + PRIVACY**.
- **OWASP Mobile Top 10 2024** como vista rápida de riesgos móviles.
- **OWASP MASTG** para decidir cómo comprobar cada control.
- OWASP Top 10 web, API Security Top 10 y ASVS cuando llegue la mini web o cualquier backend.

DaSpot guarda spots, rutas, fotos indexadas, recorridos y ajustes en el móvil. Lo que puede salir del dispositivo está acotado: mapa, búsquedas, Cerca, el geocodificador, Traccar mientras estuvo previsto y el PDF cuando se comparte. Por eso la revisión da tanto peso a privacidad, permisos, enlaces, notificaciones y copias de seguridad.

## Cómo se activa la revisión

1. Hago una revisión completa de los ocho grupos MASVS y Mobile Top 10 como máximo cada 15 días.
2. Entre completas, reviso solo los grupos que afectan a los ficheros cambiados: permisos, dependencias nativas, red, enlaces, notificaciones, SQLite o ficheros.
3. Antes de publicar, paso la lista de [antes de publicar](owasp/antes-de-publicar.md) y actualizo [antes de producción](../antes-de-produccion.md).
4. Cada hallazgo lleva referencia MASVS o Mobile Top 10, escenario, evidencia, severidad, mitigación y estado.

Nada se lanza automáticamente sin dejar constancia. El cierre de sesión propone `/revision-seguridad` cuando detecta cambios que pueden abrir un hueco.

## Estado resumido de la última revisión trasladada

| Grupo | Estado histórico | En qué me fijo |
| --- | --- | --- |
| STORAGE | Parcial | Copias Android, recorridos y tokens |
| CRYPTO | Cumple | Keystore y ausencia de criptografía propia |
| AUTH | Parcial | Acceso al servidor de localizadores previsto |
| NETWORK | Cumple en Android; falta tráfico real | TLS y destinos de red |
| PLATFORM | Parcial | Intents, enlaces `daspot://`, notificaciones y accesos rápidos |
| CODE | Parcial | Dependencias, entradas externas y versiones |
| RESILIENCE | Parcial | Firma de release y R8 |
| PRIVACY | Parcial | Ubicación, fotos, Cerca, PDF y avisos al usuario |

La revisión de origen llegó a 26 hallazgos numerados S1–S26. En esta entrega no copio todos los informes individuales; dejo el modelo de amenazas, el resumen de Mobile Top 10 y la lista previa a publicar para conservar lo que se puede aplicar directamente.

## Referencias encontradas en los prompts

| Origen | Qué he trasladado |
| --- | --- |
| `docs/prompts-aux.md`, W5 | Revisión adversarial, lista viva de bloqueos, OWASP por cadencia y por grupos, y cierre con comprobaciones |
| `docs/prompts-aux.md`, §10.3 | Crear la matriz de cumplimiento sobre las reglas del proyecto y los últimos 15 commits |
| `docs/prompts-aux.md`, §10.6 | `/revision-seguridad` como prompt operativo recurrente |
| `docs/prompts.md`, §17.5 | Revisión completa cada 15 días como máximo y revisión por grupos entre medias |
| `docs/prompts.md`, §19.3 | Matriz de seguridad, 49 reglas revisadas y actualización tras aplicar H3/H4 |
| `docs/prompts.md`, §18 y cierres posteriores | Evidencias, hallazgos y relación entre seguridad, antes de producción, ADR y tests |

## Documentos incluidos

- [Matriz de seguridad](../matriz_seguridad.md): reglas, resultado y huecos encontrados.
- [Alcance y modelo de amenazas](owasp/alcance-y-modelo-de-amenazas.md): activos, actores y superficies de entrada.
- [Mobile Top 10 2024 aplicado a DaSpot](owasp/mobile-top-10-2024.md): riesgos M1–M10 y estado conocido.
- [Antes de publicar](owasp/antes-de-publicar.md): comprobaciones que pueden bloquear una release.
- [Backend y nube](owasp/backend-y-nube.md): controles que entran cuando exista servidor.

## Referencias de origen

- `dspot-app/docs/seguridad/owasp/README.md`
- `dspot-app/docs/seguridad/owasp/alcance-y-modelo-de-amenazas.md`
- `dspot-app/docs/seguridad/owasp/mobile-top-10-2024.md`
- `dspot-app/docs/seguridad/owasp/antes-de-publicar.md`
- `dspot-app/docs/seguridad/owasp/backend-y-nube.md`
