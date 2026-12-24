import { describe, expect, it } from "vitest";
import { computeAvailableSlots, rangesOverlap } from "../../lib/services/slots";

// UTC explícito: estos tests no dependen de la zona horaria del proceso que
// los corre (antes usaban "2026-11-20T00:00:00" sin offset, que la propia
// prueba interpretaba en hora local — coincidía con el resto del test por
// construcción, pero no reflejaba cómo se usa `computeAvailableSlots` en
// producción, donde `dayStartUtc` siempre es un instante UTC ya convertido
// desde la zona del negocio).
const DAY_START_UTC = new Date("2026-11-20T00:00:00Z");

describe("computeAvailableSlots", () => {
  it("returns every slot that fits inside the availability window", () => {
    const slots = computeAvailableSlots({
      dayStartUtc: DAY_START_UTC,
      availability: [{ startTime: "09:00", endTime: "10:00" }],
      durationMinutes: 30,
      existingAppointments: [],
    });

    expect(slots).toEqual(["09:00", "09:30"]);
  });

  it("excludes a slot that would overlap an existing appointment", () => {
    const slots = computeAvailableSlots({
      dayStartUtc: DAY_START_UTC,
      availability: [{ startTime: "09:00", endTime: "10:00" }],
      durationMinutes: 30,
      existingAppointments: [
        { startAt: new Date("2026-11-20T09:30:00Z"), endAt: new Date("2026-11-20T10:00:00Z") },
      ],
    });

    expect(slots).toEqual(["09:00"]);
  });

  it("does not offer a slot that would run past the closing time", () => {
    const slots = computeAvailableSlots({
      dayStartUtc: DAY_START_UTC,
      availability: [{ startTime: "09:00", endTime: "09:45" }],
      durationMinutes: 30,
      existingAppointments: [],
    });

    // 09:00-09:30 fits; 09:30-10:00 would end after 09:45, so it must not appear.
    expect(slots).toEqual(["09:00"]);
  });

  it("excludes slots that already started relative to `now`", () => {
    const slots = computeAvailableSlots({
      dayStartUtc: DAY_START_UTC,
      availability: [{ startTime: "09:00", endTime: "11:00" }],
      durationMinutes: 30,
      existingAppointments: [],
      now: new Date("2026-11-20T10:00:00Z"),
    });

    expect(slots).toEqual(["10:00", "10:30"]);
  });

  it("returns no slots when there is no availability configured", () => {
    const slots = computeAvailableSlots({
      dayStartUtc: DAY_START_UTC,
      availability: [],
      durationMinutes: 30,
      existingAppointments: [],
    });

    expect(slots).toEqual([]);
  });
});

describe("rangesOverlap", () => {
  it("detects a partial overlap", () => {
    const a = [new Date("2026-11-20T09:00:00Z"), new Date("2026-11-20T09:30:00Z")] as const;
    const b = [new Date("2026-11-20T09:15:00Z"), new Date("2026-11-20T09:45:00Z")] as const;
    expect(rangesOverlap(a[0], a[1], b[0], b[1])).toBe(true);
  });

  it("treats back-to-back ranges as non-overlapping", () => {
    const a = [new Date("2026-11-20T09:00:00Z"), new Date("2026-11-20T09:30:00Z")] as const;
    const b = [new Date("2026-11-20T09:30:00Z"), new Date("2026-11-20T10:00:00Z")] as const;
    expect(rangesOverlap(a[0], a[1], b[0], b[1])).toBe(false);
  });
});
