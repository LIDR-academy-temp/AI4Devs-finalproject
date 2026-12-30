# ADR-0010 · Privacidad de los clientes del local: consentimiento con respaldo, baja, seudonimización y retención

**Estado:** Aceptado · **Fecha:** 2026-12-05 · **Decide:** Israel Axel Zeromski

## Contexto
El sistema guarda nombre y teléfono de los clientes del local para mandarles mensajes comerciales por WhatsApp. En Argentina eso es tratamiento de datos personales bajo la **Ley 25.326**: requiere consentimiento informado, permite al titular pedir acceso, rectificación y supresión, y pide retirar a quien no quiere recibir publicidad. La v1.1 solo decía "los ve el dueño autenticado y viajan por HTTPS", no permitía borrar a un cliente con ventas y alojaba los datos en Brasil sin mencionarlo.

Una segunda revisión marcó además: que decir "los datos no salen del sistema" es falso (el aviso los pasa a WhatsApp); que "clientes en riesgo" mostraba a quienes pidieron la baja; que el consentimiento era una fecha sin respaldo; y que lo que se llamaba "anonimizar" es, siendo honestos, **seudonimizar**.

Esto no es asesoramiento legal: el diseño busca que cumplir sea lo fácil, y el uso con datos reales queda sujeto a una revisión profesional.

## Decisión
1. **Minimización:** del cliente se guarda nombre (o apodo) y teléfono; de la mascota, especie, nombre y peso. No se pide dirección, documento ni email.
2. **Dos aceptaciones, con respaldo:** para **registrar** a un cliente hay que informarle y obtener su aceptación del tratamiento (`data_accepted`): si no acepta, no se lo registra. Recibir **avisos** es un consentimiento aparte, que se puede dar o retirar (`notices_granted`, `notices_revoked`). Cada aceptación o baja es un evento en `consent_events` (qué, cuándo, quién lo registró, **por qué medio** —mostrador, WhatsApp, formulario, importado— y **qué versión del texto** se le leyó o mostró). `customers.consent_at` guarda la fecha del primer consentimiento (la usa la medición) y `customers.opted_out_at` la baja vigente. Sin consentimiento vigente, el cliente se guarda pero **nunca aparece en Avisos del día ni en "clientes en riesgo"**.
3. **Texto de consentimiento** (versionado en el sistema): para qué se usan los datos, que se alojan en servidores fuera de Argentina (Brasil), sus derechos, y —para los avisos— que el mensaje se envía por WhatsApp y cómo darse de baja. Como **todo** cliente registrado aceptó el tratamiento con la transferencia informada, ningún dato viaja a Brasil sin esa base; igual se valida con un profesional (punto 10).
4. **Importación CSV:** un cliente importado queda con consentimiento solo si la fila dice "sí" **y** el dueño declara en la importación que tiene respaldo; el evento queda con medio "importado".
5. **Baja de avisos:** la plantilla incluye "si no querés recibir más avisos, respondé BAJA"; el dueño la registra con un toque. Volver a dar consentimiento crea un evento nuevo y limpia `opted_out_at`; el historial queda en `consent_events`.
6. **Supresión = seudonimización:** borrar un cliente pone `name = 'Cliente eliminado'`, `phone = NULL`, nombres de mascotas en `'—'`, borra sus ajustes y sus eventos de consentimiento (se conserva solo `consent_at`, sin medio ni texto, para que la cohorte del piloto no cambie) y marca `anonymized_at`. Quedan fechas, montos, especie y peso, atados a un id interno. **Para alguien sin acceso a los chats del local no es identificable; para el propio local, cruzándolo con su WhatsApp, podría serlo.** Por eso el sistema muestra un recordatorio para **borrar el chat** de ese cliente en el WhatsApp del local. Los respaldos de la base (restauración a un punto en el tiempo) conservan el dato hasta que vence su ventana, de 7 días. Si alguna vez se restaura la base a un punto anterior, los borrados posteriores a ese punto **se vuelven a aplicar** antes de volver a abrir el sistema: cada borrado deja un evento de log con el id interno del cliente (sin datos personales), y los de retención los rehace el propio `server retention`.
7. **Acceso:** el dueño puede exportar todo lo que hay de un cliente en JSON (cliente, mascotas, ventas, avisos, eventos de consentimiento).
8. **Retención:** `server retention` seudonimiza a los clientes sin compras en los últimos 24 meses. Corre una vez por día en una máquina programada de Fly.io, no dentro del proceso web. Cada corrida guarda su fecha (`settings.retention_last_run_on`); si pasan más de 2 días sin correr, la pantalla de configuración lo avisa.
9. **Adónde viajan los datos, dicho como es:**
   - **Fly.io y Neon** (São Paulo) alojan la aplicación y la base, como encargados del tratamiento.
   - **WhatsApp (Meta):** al tocar el botón de aviso, el teléfono y el mensaje (nombre del cliente, de las mascotas y del producto) pasan a la app de WhatsApp del dispositivo y quedan en ese chat. Para no repartir datos en teléfonos personales, se recomienda **un único número de WhatsApp Business del local** para los avisos.
   - **La API de IA no recibe ningún dato de clientes:** solo la foto de la bolsa, sin metadatos ([ADR-0013](0013-controles-sobre-la-tabla-leida-por-ia.md)).
   - Los **logs** registran la plantilla de la ruta (`/api/v1/customers`), nunca la URL con parámetros ni cuerpos, nombres o teléfonos.
10. **Responsabilidades del local** (fuera del software, en un checklist dentro del sistema): inscribir la base ante la AAIP, usar el texto de consentimiento, y verificar con un profesional la transferencia a Brasil y los acuerdos de tratamiento de datos con los proveedores **antes de cargar datos reales**. La demo y los tests usan solo datos inventados. **Modo demo:** una instalación nueva arranca en modo demo (`settings.live_since` vacío) y muestra en todas las pantallas un cartel fijo: "Modo demo: no cargues datos de clientes reales". El paso a datos reales se hace por consola (`server go-live`), que exige que no queden clientes de demo en la base y deja registrada la fecha.
11. **Roles:** solo el **dueño** puede exportar, seudonimizar, importar y cambiar la configuración; los empleados no.

## Alternativas descartadas
- **Borrado físico en cascada del cliente:** cumple la supresión, pero cambia retroactivamente los reportes y la comparación con el grupo de control. Se elige seudonimizar y declararlo con honestidad.
- **Consentimiento como un simple tilde:** sin medio ni texto no sirve como respaldo ante un reclamo.
- **Consentimiento implícito ("si te compra, le podés escribir"):** es el caso en que el aviso se vive como spam y el que la ley pide evitar.
- **Base de datos en Argentina:** evitaría la transferencia internacional, pero ni Fly.io ni Neon tienen región en Argentina. Si la revisión legal lo exigiera, el plan B es un proveedor con región local, y el resto del diseño no cambia.

## Consecuencias
- ✅ Consentimiento, baja, acceso, supresión y retención están en el sistema, no en una promesa; el producto no dice que los datos "no salen" cuando sí pasan por WhatsApp.
- ✅ El aviso solo llega a quien lo pidió y hay respaldo de cómo lo pidió.
- ⚠️ Menos clientes avisables (los que no dieron consentimiento). Se mide la cobertura del consentimiento (PRD §9).
- ⚠️ La seudonimización no es anonimización perfecta frente al propio local; se acepta, se declara y se mitiga con el recordatorio de borrar el chat.
- ⚠️ `customers.phone` admite `NULL` solo para clientes seudonimizados (restricción `CHECK`).
- ⚠️ Hay un paso legal fuera del software que el local tiene que hacer antes de usarlo con datos reales.
