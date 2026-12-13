import { describe, expect, it } from "vitest";

import { pageTimeZone, validTimeZone } from "../../src/shared/time-zone";

// The time zone pages are formatted in (FR-38): the one the browser sent in
// its cookie, or UTC (design decision 8 of the T-14 change).

describe("pageTimeZone", () => {
  it("FR-38 the server uses the time zone the browser sent", () => {
    expect(pageTimeZone("America/Havana")).toBe("America/Havana");
    expect(pageTimeZone(undefined)).toBe("UTC");
    expect(pageTimeZone("Mars/Base")).toBe("UTC");
  });

  it("FR-38 only time zone names are accepted", () => {
    for (const value of ["", "+05:00", "UTC; path=/", "x".repeat(65), 42]) {
      expect(validTimeZone(value)).toBeUndefined();
    }
    expect(validTimeZone("Europe/Madrid")).toBe("Europe/Madrid");
    expect(validTimeZone("UTC")).toBe("UTC");
  });
});
