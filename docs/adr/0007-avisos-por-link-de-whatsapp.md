# ADR-0007 · Los avisos se mandan con un link `wa.me`, no con la API de WhatsApp

**Estado:** Aceptado · **Fecha:** 2026-12-05 · **Decide:** Israel Axel Zeromski

## Contexto
El valor del producto depende de que el aviso llegue al cliente por un canal que ya usa: en Argentina, WhatsApp. La API oficial (WhatsApp Business Platform) permite enviar mensajes automáticos, pero requiere verificar el negocio con Meta, aprobar plantillas y pagar por conversación. El MVP todavía tiene que probar que avisar hace volver al cliente.

## Decisión
Cada aviso es un link `https://wa.me/<teléfono>?text=<mensaje>` que abre WhatsApp con el mensaje armado. El dueño lo envía con un toque desde su propio WhatsApp y después marca "Avisado" en el sistema. Abrir el link **no** cuenta como avisado.

## Alternativas descartadas
- **API oficial de WhatsApp:** automatiza el envío, pero suma costo, trámites y semanas de espera antes de validar la hipótesis.
- **Servicios no oficiales que automatizan WhatsApp Web:** violan los términos de uso y pueden hacer que bloqueen el número del local.
- **Email o SMS:** los clientes de un pet shop de barrio no los leen como leen WhatsApp.

## Consecuencias
- ✅ Costo cero, sin trámites, y el mensaje sale del número que el cliente ya conoce, así que no parece spam.
- ✅ Sin servicios externos ni tareas en segundo plano.
- ⚠️ El dueño tiene que tocar cada aviso: con 10 o 20 avisos por día es razonable; con cientos no escala. Ese es el momento de revisar esta decisión.
- ⚠️ El sistema no sabe si el mensaje se envió de verdad, solo si el dueño lo marcó como avisado.
