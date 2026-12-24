import { execSync } from "node:child_process";
import "dotenv/config";

// Aplica las migraciones contra la base de datos de pruebas (separada de la
// de desarrollo) antes de correr la suite. Requiere el Postgres local de
// docker-compose arriba — ver CLAUDE.md § Validación y tests.
const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  "postgresql://agendaya:agendaya@localhost:5432/agendaya_test?schema=public";

export async function setup() {
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: "inherit",
  });
}
