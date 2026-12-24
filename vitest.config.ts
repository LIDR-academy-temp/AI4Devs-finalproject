import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // Solo unitarios: rápidos, sin dependencias externas, aptos para
    // `npm run validate` y el hook pre-commit. Las de integración viven en
    // vitest.integration.config.ts (necesitan Postgres local arriba).
    include: ["tests/unit/**/*.test.ts"],
  },
});
