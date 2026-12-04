# OWASP Mobile Top 10 (2024) aplicado a DaSpot

Este resumen recoge la revisión completa del 27 de noviembre de 2026 y la actualización por grupos del 1 de diciembre. El detalle original está en los controles MASVS y en los hallazgos S1–S26.

| Riesgo | ¿Aplica? | Estado trasladado |
| --- | --- | --- |
| M1. Credenciales | Sí, por servicios externos | Parcial: revisar tokens, almacenamiento y revocación |
| M2. Cadena de suministro | Sí | Parcial: revisar `npm audit`, parches y dependencias nativas |
| M3. Identificación y autorización | Poco en la app; sí en servicios externos | Parcial |
| M4. Entradas y salidas | Sí | Parcial: deep links, intents, EXIF, respuestas externas y HTML del PDF |
| M5. Comunicación insegura | Sí | Cumple en Android según la revisión estática; falta confirmar tráfico real |
| M6. Privacidad insuficiente | Sí, es de lo más importante | Parcial: ubicación, fotos, Cerca, notificaciones y PDF |
| M7. Binario débil | Poco, no hay secretos propios | Parcial: firma de release y R8 |
| M8. Configuración insegura | Sí | Parcial: permisos, componentes exportados y accesos rápidos |
| M9. Almacenamiento inseguro | Sí | Parcial: SQLite, copias de seguridad y datos de recorridos |
| M10. Criptografía insuficiente | Sí, al guardar secretos | Cumple en el alcance revisado: almacén seguro y sin criptografía propia |

## Cuándo volver a pasarla

- Cada 15 días como máximo para los diez riesgos.
- Al añadir un permiso, una dependencia nativa, una conexión de red, un enlace o un dato nuevo en SQLite.
- Antes de publicar una versión.
- Cuando OWASP publique una versión nueva del Mobile Top 10.

Los estados son históricos y no sustituyen una revisión nueva del código o del APK.
