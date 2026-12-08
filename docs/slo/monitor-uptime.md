# Monitor de uptime

El monitor externo es a la vez **la medición del SLI de disponibilidad** y **su aviso urgente** ([`README.md`](README.md)). Lo da de alta el autor: necesita una cuenta y un email que no van en el repositorio.

## Qué servicio

Comprobado el 2026-12-01 en sus páginas de precios:

| Servicio                 | Plan gratuito                                                                                                                                           | Encaja                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| Cloudflare Health Checks | No está en el plan Free: 0 comprobaciones ([fuente](https://developers.cloudflare.com/health-checks/))                                                  | No, sin pagar el plan Pro |
| **UptimeRobot**          | 50 monitores, cada 5 minutos, monitor por palabra clave, comprobación desde otra ubicación antes de avisar ([fuente](https://uptimerobot.com/pricing/)) | **Sí**                    |
| Better Stack Uptime      | 10 monitores, avisos por email y Slack ([fuente](https://betterstack.com/pricing)). Intervalo y palabra clave del plan gratuito sin confirmar           | Alternativa               |

Se elige **UptimeRobot**. La palabra clave es lo que hace falta: un 200 sin base detrás no puede contar como disponible.

## Configuración

| Campo                     | Valor                                                                                                                            |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Tipo                      | Keyword                                                                                                                          |
| URL                       | `https://<dominio>/api/health/ready`                                                                                             |
| Palabra clave             | `"database":"ok"`                                                                                                                |
| Avisar cuando             | la palabra clave **no** está. Cubre el 503 de la base caída, un 502 de Cloudflare con el túnel abajo, y cualquier otra respuesta |
| Intervalo                 | 5 minutos, el mínimo del plan gratuito                                                                                           |
| Contacto                  | el email del autor                                                                                                               |
| Ventanas de mantenimiento | ninguna. Un despliegue que deja la web caída la deja caída para quien la usa, y cuenta                                           |

`/api/health/ready` es pública, no lleva sesión y responde `{"status":"ok","database":"ok"}` o un 503 sin detalle (ADR-0004). No expone nada que el monitor no necesite.

## Lo que hace el aviso

Un sondeo malo confirmado ya supera el burn rate urgente: con 12 sondeos por hora, uno solo es más del 7,2 %. Al recibir el email:

1. Abrir `https://<dominio>/api/health/ready` desde el navegador. Si responde, era un corte de red entre el monitor y Cloudflare: anotarlo y seguir.
2. Si no responde, entrar en el VPS y seguir `docs/runbooks.md`. El orden es túnel, contenedores y base: `docker compose -f docker/docker-compose.prod.yml ps`.
3. Al cerrar, anotar en `docs/hallazgos.md` la causa si no es trivial.

## La medición del SLI

UptimeRobot da el porcentaje de uptime de las últimas 24 horas, 7 días y 30 días. El de 30 días es el SLI, y se compara contra el 99,5 %. Es la revisión semanal de [`README.md`](README.md): por debajo del 99,5 % en 30 días, el presupuesto está agotado.
