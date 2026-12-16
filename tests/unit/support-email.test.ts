import { afterEach, describe, expect, it, vi } from "vitest";

import { supportEmail } from "../../src/server/support-email";

// The contact address the public pages publish (FR-40, FR-41;
// docs/06-INFRASTRUCTURE.md, section 7).

describe("Support address", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("T-41 the public pages publish the configured address", () => {
    vi.stubEnv("SUPPORT_EMAIL", "  support@comproparati.com ");
    expect(supportEmail()).toBe("support@comproparati.com");
  });

  it("T-41 the public pages fail without an address", () => {
    vi.stubEnv("SUPPORT_EMAIL", "");
    expect(() => supportEmail()).toThrow(/SUPPORT_EMAIL isn't set/);
  });

  it("T-41 production refuses the example address", () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const address of [
      "support@example.com",
      "support@example.net",
      "support@EXAMPLE.org",
    ]) {
      vi.stubEnv("SUPPORT_EMAIL", address);
      expect(() => supportEmail(), address).toThrow(/example address/);
    }
    // The browser tests run a production build with a reserved test domain.
    vi.stubEnv("SUPPORT_EMAIL", "support@example.test");
    expect(supportEmail()).toBe("support@example.test");
  });
});
