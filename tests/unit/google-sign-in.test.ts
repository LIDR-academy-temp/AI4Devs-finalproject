import { afterEach, describe, expect, it, vi } from "vitest";

import { googleSignInAvailable } from "../../src/server/auth";

// Welcome offers Google sign-in only when the OAuth client's ID and secret are
// both set (docs/09-SETUP-CHECKLIST.md, section 1.2).

describe("Google sign-in availability", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("T-06 Welcome offers Google sign-in only with both credentials", () => {
    const cases: [string, string, boolean][] = [
      ["", "", false],
      ["client-id", "", false],
      ["", "client-secret", false],
      ["client-id", "client-secret", true],
    ];
    for (const [clientId, clientSecret, expected] of cases) {
      vi.stubEnv("GOOGLE_CLIENT_ID", clientId);
      vi.stubEnv("GOOGLE_CLIENT_SECRET", clientSecret);
      expect(googleSignInAvailable(), `${clientId}/${clientSecret}`).toBe(
        expected,
      );
    }
  });
});
