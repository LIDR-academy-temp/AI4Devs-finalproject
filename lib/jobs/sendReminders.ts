import { prisma } from "../db";
import { sendWhatsAppMessage } from "../notifications/whatsapp";
import { isDueForReminder, renderReminderMessage } from "../services/reminders";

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
      console.error(`No se pudo enviar el recordatorio de la cita ${appt.id}:`, err);
    }
  }

  return { total: due.length, sent, failed };
}
