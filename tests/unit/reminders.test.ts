import { describe, expect, it } from "vitest";
import { isDueForReminder, renderReminderMessage } from "../../lib/services/reminders";

describe("renderReminderMessage", () => {
  it("replaces every placeholder with its value", () => {
    const message = renderReminderMessage(
      "Hola {{clientName}}! Tu cita de {{service}} es el {{date}} a las {{time}} en {{business}}.",
      {
        clientName: "Ana Pérez",
        service: "Corte de cabello",
        date: "20/11/2026",
        time: "09:00",
        business: "Barbería Demo",
      }
    );

    expect(message).toBe(
      "Hola Ana Pérez! Tu cita de Corte de cabello es el 20/11/2026 a las 09:00 en Barbería Demo."
    );
  });

  it("replaces every occurrence of a repeated placeholder", () => {
    const message = renderReminderMessage("{{clientName}}, {{clientName}}!", {
      clientName: "Luis",
      service: "",
      date: "",
      time: "",
      business: "",
    });

    expect(message).toBe("Luis, Luis!");
  });
});

describe("isDueForReminder", () => {
  const now = new Date("2026-11-20T10:00:00");

  it("is due when the appointment starts within the next 24h", () => {
    const appt = {
      startAt: new Date("2026-11-21T09:00:00"),
      status: "pending",
      reminderSentAt: null,
    };
    expect(isDueForReminder(appt, now)).toBe(true);
  });

  it("is not due when the appointment is more than 24h away", () => {
    const appt = {
      startAt: new Date("2026-11-22T11:00:00"),
      status: "pending",
      reminderSentAt: null,
    };
    expect(isDueForReminder(appt, now)).toBe(false);
  });

  it("is not due when the reminder was already sent", () => {
    const appt = {
      startAt: new Date("2026-11-21T09:00:00"),
      status: "pending",
      reminderSentAt: new Date("2026-11-20T09:00:00"),
    };
    expect(isDueForReminder(appt, now)).toBe(false);
  });

  it("is not due for a cancelled appointment", () => {
    const appt = {
      startAt: new Date("2026-11-21T09:00:00"),
      status: "cancelled",
      reminderSentAt: null,
    };
    expect(isDueForReminder(appt, now)).toBe(false);
  });

  it("is not due once the appointment has already started", () => {
    const appt = {
      startAt: new Date("2026-11-20T09:00:00"),
      status: "pending",
      reminderSentAt: null,
    };
    expect(isDueForReminder(appt, now)).toBe(false);
  });
});
