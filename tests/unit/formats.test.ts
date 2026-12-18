import { createFormatter } from "next-intl";
import { describe, expect, it } from "vitest";

import { calendarDate, formats } from "../../src/i18n/formats";

// Dates and numbers follow the user's language (FR-38), with the formats the
// app's pages use (src/i18n/request.ts).

/** A formatter for a page in the given language and time zone. */
function formatter(locale: "es" | "en", timeZone = "UTC") {
  return createFormatter({ locale, timeZone, formats });
}

const shipDate = calendarDate("2026-10-18");

describe("formats", () => {
  it("AC-99 dates and numbers use the English format", () => {
    const format = formatter("en");
    expect(format.dateTime(shipDate, "short")).toBe("10/18/2026");
    expect(format.dateTime(shipDate, "long")).toBe("October 18, 2026");
    expect(format.number(8, "integer")).toBe("8");
    expect(format.number(1250, "integer")).toBe("1,250");
  });

  it("FR-38 dates and numbers use the Spanish format", () => {
    const format = formatter("es");
    expect(format.dateTime(shipDate, "short")).toBe("18/10/2026");
    expect(format.dateTime(shipDate, "long")).toBe("18 de octubre de 2026");
    expect(format.number(8, "integer")).toBe("8");
    expect(format.number(12500, "integer")).toBe("12.500");
  });

  it("FR-38 a calendar date shows the same day everywhere", () => {
    const original = process.env.TZ;
    try {
      for (const zone of ["America/Havana", "Asia/Tokyo", "UTC"]) {
        process.env.TZ = zone;
        // The page's time zone, the device's, doesn't move the day either.
        expect(
          formatter("es", zone).dateTime(calendarDate("2026-10-18"), "long"),
        ).toBe("18 de octubre de 2026");
        expect(
          formatter("en", zone).dateTime(calendarDate("2026-10-18"), "short"),
        ).toBe("10/18/2026");
        expect(calendarDate("2026-01-01").toISOString()).toBe(
          "2026-01-01T00:00:00.000Z",
        );
      }
    } finally {
      process.env.TZ = original;
    }
  });

  it("FR-38 a time of day follows the device's time zone", () => {
    const moment = new Date("2026-12-14T01:30:00Z");
    expect(formatter("en", "America/Havana").dateTime(moment, "dateTime")).toBe(
      "December 13, 2026 at 8:30 PM",
    );
    expect(formatter("es", "America/Havana").dateTime(moment, "dateTime")).toBe(
      "13 de diciembre de 2026 a las 20:30",
    );
    // The same moment on a device in Tokyo is already the next day.
    expect(formatter("en", "Asia/Tokyo").dateTime(moment, "dateTime")).toBe(
      "December 14, 2026 at 10:30 AM",
    );
  });

  it("FR-38 a value that isn't a calendar date is refused", () => {
    expect(() => calendarDate("18/10/2026")).toThrow(RangeError);
  });
});
