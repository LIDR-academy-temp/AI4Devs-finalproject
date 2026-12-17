export interface ReminderTemplateData {
  clientName: string;
  service: string;
  date: string;
  time: string;
  business: string;
}

export function renderReminderMessage(template: string, data: ReminderTemplateData): string {
  return template
    .replaceAll("{{clientName}}", data.clientName)
    .replaceAll("{{service}}", data.service)
    .replaceAll("{{date}}", data.date)
    .replaceAll("{{time}}", data.time)
    .replaceAll("{{business}}", data.business);
}

export interface ReminderCandidate {
  startAt: Date;
  status: string;
  reminderSentAt: Date | null;
}

// Una cita entra en la ventana de recordatorio cuando falta <= `windowHours`
// para que empiece (y aún no empezó). No se acota por abajo (p.ej. "entre 23h
// y 25h"): así, si el job estuvo caído, la primera corrida que la vea todavía
// la atrapa en vez de perder el recordatorio para siempre.
export function isDueForReminder(
  appointment: ReminderCandidate,
  now: Date,
  windowHours = 24
): boolean {
  if (appointment.status === "cancelled") return false;
  if (appointment.reminderSentAt) return false;

  const msUntilStart = appointment.startAt.getTime() - now.getTime();
  if (msUntilStart <= 0) return false;

  return msUntilStart <= windowHours * 60 * 60 * 1000;
}
