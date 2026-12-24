import { describe, expect, it } from "vitest";
import { getZonedParts, zonedTimeToUtc } from "../../lib/services/timezone";

// America/Lima es UTC-5 todo el año (sin horario de verano), así que estos
// casos son deterministas sin importar en qué TZ corra el runner de tests.
describe("zonedTimeToUtc", () => {
  it("convierte 09:00 en America/Lima a 14:00 UTC", () => {
    const utc = zonedTimeToUtc("2026-12-29T09:00:00", "America/Lima");
    expect(utc.toISOString()).toBe("2026-12-29T14:00:00.000Z");
  });

  it("convierte 09:00 en UTC a 09:00 UTC (sin desfase)", () => {
    const utc = zonedTimeToUtc("2026-12-29T09:00:00", "UTC");
    expect(utc.toISOString()).toBe("2026-12-29T09:00:00.000Z");
  });
});

describe("getZonedParts", () => {
  it("lee la hora de pared en America/Lima a partir de un instante UTC", () => {
    const parts = getZonedParts(new Date("2026-12-29T14:00:00Z"), "America/Lima");
    expect(parts).toEqual({ dateStr: "2026-12-29", dayOfWeek: 2, hours: 9, minutes: 0 });
  });

  it("cruza al día siguiente cuando la hora de pared ya pasó medianoche en la zona del negocio", () => {
    // 2026-12-29 23:00 UTC es 2026-12-30 04:00 en UTC+5 (ej. Asia/Karachi).
    const parts = getZonedParts(new Date("2026-12-29T23:00:00Z"), "Asia/Karachi");
    expect(parts.dateStr).toBe("2026-12-30");
    expect(parts.dayOfWeek).toBe(3);
  });

  it("round-trips con zonedTimeToUtc", () => {
    const utc = zonedTimeToUtc("2026-12-29T09:00:00", "America/Lima");
    const parts = getZonedParts(utc, "America/Lima");
    expect(parts).toEqual({ dateStr: "2026-12-29", dayOfWeek: 2, hours: 9, minutes: 0 });
  });
});
