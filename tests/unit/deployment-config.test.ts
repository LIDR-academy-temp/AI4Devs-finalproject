import { readFileSync } from "node:fs";
import { matchesGlob } from "node:path";

import { describe, expect, it } from "vitest";

// The production deployment settings in vercel.json (docs/06-INFRASTRUCTURE.md,
// section 3).

type VercelConfig = {
  buildCommand?: string;
  regions?: string[];
  git?: { deploymentEnabled?: boolean | Record<string, boolean> };
};

const config = JSON.parse(
  readFileSync(new URL("../../vercel.json", import.meta.url), "utf8"),
) as VercelConfig;

/**
 * Models Vercel's documented rule for `git.deploymentEnabled`: patterns use
 * minimatch syntax, and a branch matching several rules deploys when at least
 * one of them is true (https://vercel.com/docs/project-configuration/git-configuration).
 * The manual check in the setup checklist confirms the real behavior.
 */
function deploys(branch: string): boolean {
  const setting = config.git?.deploymentEnabled ?? true;
  if (typeof setting === "boolean") return setting;
  const matches = Object.entries(setting).filter(([pattern]) =>
    matchesGlob(branch, pattern),
  );
  return matches.length === 0 || matches.some(([, enabled]) => enabled);
}

describe("deployment configuration", () => {
  it("T-06 the build runs migrations before building", () => {
    const steps = (config.buildCommand ?? "").split("&&").map((s) => s.trim());
    expect(steps).toEqual(["npm run db:migrate", "npm run build"]);
    expect(config.buildCommand).not.toMatch(/seed/);
  });

  it("T-06 a push to another branch doesn't deploy", () => {
    expect(deploys("main")).toBe(true);
    for (const branch of [
      "chore/t-06-production-deployment",
      "feat/t-07-groups-api",
      "feature/entrega-2-OJE",
      "final-project-OJE",
      "dependabot/npm_and_yarn/next-16.5.0",
    ]) {
      expect(deploys(branch), branch).toBe(false);
    }
  });

  it("T-06 local secrets aren't uploaded by the Vercel CLI", () => {
    const ignored = readFileSync(
      new URL("../../.vercelignore", import.meta.url),
      "utf8",
    )
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"));
    // A pattern ending in "/" ignores the folder and everything in it.
    const isIgnored = (file: string) =>
      ignored.some((pattern) =>
        pattern.endsWith("/")
          ? file.startsWith(pattern)
          : matchesGlob(file, pattern),
      );
    for (const file of [
      ".env",
      ".env.production",
      ".OLD-env",
      ".envrc",
      ".claude-auth/credentials.json",
      ".claude/settings.local.json",
      ".impeccable/config.local.json",
      "server.pem",
    ]) {
      expect(isIgnored(file), file).toBe(true);
    }
    expect(isIgnored("vercel.json")).toBe(false);
    expect(isIgnored("package.json")).toBe(false);
  });

  it("T-06 functions run in the database's region", () => {
    // Cleveland, next to the Neon database in AWS US East 2
    // (docs/09-SETUP-CHECKLIST.md, section 2).
    expect(config.regions).toEqual(["cle1"]);
  });
});
