import { defineConfig } from "vitest/config";

const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  "postgresql://agendaya:agendaya@localhost:5432/agendaya_test?schema=public";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/integration/**/*.test.ts"],
    globalSetup: ["tests/integration/globalSetup.ts"],
    // Propaga DATABASE_URL a los workers de test (no solo al proceso de
    // globalSetup): lib/db.ts crea su PrismaClient leyendo esta variable, así
    // que las rutas bajo prueba terminan hablando con la base de pruebas sin
    // tocar su código.
    env: { DATABASE_URL: TEST_DATABASE_URL },
    testTimeout: 15_000,
    fileParallelism: false,
  },
});
