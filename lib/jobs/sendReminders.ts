import { prisma } from "../db";
import { sendWhatsAppMessage } from "../notifications/whatsapp";
import { isDueForReminder, renderReminderMessage } from "../services/reminders";
import { checkRateLimit } from "../security/rateLimit";

export interface ReminderJobResult {
  total: number;
  sent: number;
  failed: number;
}

export async function runReminderJob(now: Date = new Date()): Promise<ReminderJobResult> {
  const candidates = await prisma.appointment.findMany({
    where: { status: { not: "cancelled" }, reminderSentAt: null, startAt: { gt: now } },
    include: { service: true, business: true },
  });

  const due = candidates.filter((appt) => isDueForReminder(appt, now));

  let sent = 0;
  let failed = 0;

  for (const appt of due) {
    // Tope por número destino: sin esto, alguien podría crear reservas falsas
    // con el teléfono de un tercero (clientPhone nunca se verifica al
    // reservar) para usar este job como relay de mensajes de WhatsApp hacia
    // números que no pidieron nada.
    const phoneLimit = checkRateLimit(`reminder-phone:${appt.clientPhone}`, 5, 24 * 60 * 60 * 1000);
    if (!phoneLimit.allowed) {
      failed++;
      console.error(`Recordatorio omitido por límite diario del número destino (cita ${appt.id})`);
      continue;
    }

    const message = renderReminderMessage(appt.business.confirmationMessageTemplate, {
      clientName: appt.clientName,
      service: appt.service.name,
      date: appt.startAt.toLocaleDateString("es-PE", { timeZone: appt.business.timezone }),
      time: appt.startAt.toLocaleTimeString("es-PE", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: appt.business.timezone,
      }),
      business: appt.business.name,
    });

    try {
      await sendWhatsAppMessage({ to: appt.clientPhone, body: message });
      await prisma.appointment.update({
        where: { id: appt.id },
        data: { reminderSentAt: new Date() },
      });
      sent++;
    } catch (err) {
      // No se marca reminderSentAt: la próxima corrida del job reintenta,
      // sin que un fallo individual bloquee el resto del batch (Historia de
      // Usuario 3).
      failed++;
      // Solo el id de la cita y el mensaje de error de Twilio (diagnóstico,
      // p.ej. "número inválido") — nunca el objeto de error completo, que
      // podría arrastrar datos de la petición o del cliente hacia los logs.
      const reason = err instanceof Error ? err.message : "error desconocido";
      console.error(`No se pudo enviar el recordatorio de la cita ${appt.id}: ${reason}`);
    }
  }

  return { total: due.length, sent, failed };
}
