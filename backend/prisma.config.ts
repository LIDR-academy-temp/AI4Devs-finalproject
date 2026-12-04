import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'prisma/config';

const envFile = join(__dirname, '..', '.env');
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  // Sin `env()` de Prisma: generar el cliente no debe exigir la dirección de la base de datos.
  datasource: { url: process.env['DATABASE_URL'] ?? '' },
});
