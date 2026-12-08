# Servidor y nube: controles para cuando existan

DaSpot no tiene servidor propio en el alcance actual. Este documento prepara la revisión si entra una mini web, compartir spots, cuentas, copias en la nube o un Worker de Cloudflare con D1/R2.

## Estándares previstos

- OWASP Top 10 web para la mini web.
- OWASP API Security Top 10 para la API.
- OWASP ASVS 5.0, como lista mínima de verificación del servidor.

## Controles que habrá que decidir

| Riesgo | Qué tendré que comprobar |
| --- | --- |
| Acceso a objetos | Nadie puede ver o borrar el spot de otra persona cambiando un identificador |
| Identificación | Tokens con caducidad, renovación, revocación y límite de intentos |
| Propiedades expuestas | No devolver emails, coordenadas exactas ni campos que no correspondan |
| Recursos | Límites de tamaño, frecuencia y consumo por usuario |
| URLs y subidas | URLs firmadas, de un solo uso, con tipo y tamaño comprobados |
| Configuración web | CORS, CSP, HSTS, errores y almacenamiento no público por defecto |
| Inyección | HTML escapado y consultas parametrizadas |
| Registro | Registrar accesos y errores sin guardar ubicaciones innecesarias |

## Privacidad

Antes de subir algo tengo que explicar qué sale del móvil, retirar EXIF que no haga falta, permitir borrar el contenido y poner caducidad a los enlaces. Las fotos con personas y las métricas necesitan una decisión propia.

El modelo de amenazas se amplía en un ADR antes de empezar el backend; no doy por hecho que los controles de la app móvil basten para una API.
